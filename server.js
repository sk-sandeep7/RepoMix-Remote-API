import express from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import os from 'os';
import { fileURLToPath } from 'url';
import { runCli } from 'repomix';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;
// Tuning knobs for stability on limited-memory hosts (e.g., Render free tier)
const MAX_CONCURRENT_JOBS = Number(process.env.MAX_CONCURRENT_JOBS || 1);
const MAX_QUEUE = Number(process.env.MAX_QUEUE || 2);
const MAX_REPO_SIZE_KB = Number(process.env.MAX_REPO_SIZE_KB || 100000); // ~100 MB as GitHub-reported size
const JOB_TIMEOUT_MS = Number(process.env.JOB_TIMEOUT_MS || 4 * 60 * 1000); // 4 minutes

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static('.'));

// Simple in-process concurrency limiter
let activeJobs = 0;
const waitQueue = [];

function dequeueNext() {
  if (activeJobs >= MAX_CONCURRENT_JOBS) return;
  const next = waitQueue.shift();
  if (!next) return;
  activeJobs += 1;
  next();
}

async function runWithQueue(taskFactory) {
  if (activeJobs >= MAX_CONCURRENT_JOBS) {
    if (waitQueue.length >= MAX_QUEUE) {
      const err = new Error('Server is busy, please retry later');
      err.status = 429;
      throw err;
    }
    // Wrap the task execution in a Promise that resolves when the task is picked
    await new Promise((resolve) => waitQueue.push(resolve));
  }
  activeJobs += 1;
  try {
    return await taskFactory();
  } finally {
    activeJobs -= 1;
    dequeueNext();
  }
}

// Utility: ensure a temp working directory per job and clean it up
function makeTempWorkdir() {
  const prefix = path.join(os.tmpdir(), 'repomix-');
  const dir = fs.mkdtempSync(prefix);
  return dir;
}

function rimraf(targetPath) {
  try {
    if (fs.existsSync(targetPath)) {
      fs.rmSync(targetPath, { recursive: true, force: true });
    }
  } catch (e) {
    console.error('Cleanup error:', e);
  }
}

// Utility: Fetch repo size from GitHub API to pre-filter very large repos
async function fetchGithubRepoSizeKB(repoUrl) {
  try {
    const m = repoUrl.match(/^https:\/\/github\.com\/([\w\-.]+)\/([\w\-.]+)(?:\/.+)?$/);
    if (!m) return null;
    const owner = m[1];
    const repo = m[2];
    const apiUrl = `https://api.github.com/repos/${owner}/${repo}`;
    const headers = { 'Accept': 'application/vnd.github+json' };
    if (process.env.GITHUB_TOKEN) {
      headers['Authorization'] = `Bearer ${process.env.GITHUB_TOKEN}`;
    }
    const controller = new AbortController();
    const id = setTimeout(() => controller.abort(), 10000);
    const resp = await fetch(apiUrl, { headers, signal: controller.signal });
    clearTimeout(id);
    if (!resp.ok) return null;
    const data = await resp.json();
    // GitHub returns size in KB
    if (typeof data.size === 'number') return data.size;
  } catch (e) {
    // ignore
  }
  return null;
}

// Clone and process a GitHub repo in an isolated temp directory with timeout
async function processRemoteRepo(repoUrl) {
  const workdir = makeTempWorkdir();
  const timestamp = Date.now();
  const outputFileName = `output_${timestamp}.txt`;
  // Use absolute path to avoid cwd ambiguity
  const absOutputPath = path.join(workdir, outputFileName);
  const options = {
    remote: repoUrl,
    output: absOutputPath,
    compress: true,
  };

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), JOB_TIMEOUT_MS);

  try {
    // Note: runCli signature runCli(args, cwd, options). We run in an isolated cwd.
    const result = await runCli(['.'], workdir, options);
    // Prefer the absolute output path, but fall back to any .txt in workdir if missing
    let outputPath = absOutputPath;
    if (!fs.existsSync(outputPath)) {
      const txtFiles = fs.readdirSync(workdir).filter(f => f.toLowerCase().endsWith('.txt'));
      if (txtFiles.length > 0) {
        outputPath = path.join(workdir, txtFiles[0]);
      }
    }
    // result is { packResult, config }. packResult contains totalTokens
    const totalTokens = result && result.packResult ? result.packResult.totalTokens : undefined;
    return { workdir, outputPath, outputFileName: path.basename(outputPath), totalTokens };
  } catch (error) {
    // Propagate error after ensuring cleanup is handled by caller
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}

// API Routes
app.get('/', (req, res) => {
  res.json({
    message: 'GitHub Repomix API',
    endpoints: {
      'POST /process': 'Process a GitHub repository and get a .txt file',
      'GET /': 'This help message'
    },
    usage: {
      method: 'POST',
      url: '/process',
      body: {
        githubUrl: 'https://github.com/username/repository'
      }
    }
  });
});

// Simple health endpoint useful for containers/platforms
app.get('/health', (req, res) => {
  res.json({ status: 'ok', activeJobs, queue: waitQueue.length });
});

app.post('/process', async (req, res) => {
  try {
    // Accept both githubUrl and url for compatibility with various clients (e.g., n8n)
    const githubUrl = req.body.githubUrl || req.body.url;
    
    if (!githubUrl) {
      return res.status(400).json({ 
        error: 'GitHub URL is required',
        example: { githubUrl: 'https://github.com/username/repository' }
      });
    }

    // Validate GitHub URL format
    const githubUrlPattern = /^https:\/\/github\.com\/[\w\-\.]+\/[\w\-\.]+\/?$/;
    if (!githubUrlPattern.test(githubUrl)) {
      return res.status(400).json({ 
        error: 'Invalid GitHub URL format',
        expected: 'https://github.com/username/repository'
      });
    }

    // Pre-flight: check GitHub-reported size to avoid huge repos on low-memory hosts
    const sizeKB = await fetchGithubRepoSizeKB(githubUrl);
    if (sizeKB != null && sizeKB > MAX_REPO_SIZE_KB) {
      return res.status(413).json({ 
        error: 'Repository too large for this service',
        limitKB: MAX_REPO_SIZE_KB,
        reportedKB: sizeKB
      });
    }

    console.log(`Processing repository: ${githubUrl}`);

    // Enforce concurrency limits
  const jobResult = await runWithQueue(() => processRemoteRepo(githubUrl));
  const { workdir, outputPath, outputFileName, totalTokens } = jobResult;

    try {
      // Check if file exists
      if (!fs.existsSync(outputPath)) {
        const listing = fs.existsSync(workdir) ? fs.readdirSync(workdir) : [];
        rimraf(workdir);
        return res.status(500).json({ 
          error: 'Failed to generate output file',
          debug: { workdir, files: listing }
        });
      }

      // If the file is too large, abort to protect memory/bandwidth for JSON response
      const stat = fs.statSync(outputPath);
      const maxResponseBytes = Number(process.env.MAX_RESPONSE_BYTES || 2 * 1024 * 1024); // 2MB default
      if (stat.size > maxResponseBytes) {
        rimraf(workdir);
        return res.status(413).json({ 
          error: 'Output too large to return as JSON',
          limitBytes: maxResponseBytes,
          actualBytes: stat.size
        });
      }

      // Read file content and return JSON with totalTokens and text
      const text = fs.readFileSync(outputPath, 'utf8');
      // Cleanup before responding to minimize temp usage
      rimraf(workdir);
      return res.status(200).json({
        totalTokens: typeof totalTokens === 'number' ? totalTokens : null,
        text,
      });
    } catch (sendErr) {
      rimraf(workdir);
      throw sendErr;
    }

  } catch (error) {
    console.error('Error in /process endpoint:', error);
    res.status(500).json({ 
      error: 'Failed to process repository',
      details: error.message 
    });
  }
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📖 API documentation available at http://localhost:${PORT}`);
  console.log(`🔗 Process repos at http://localhost:${PORT}/process`);
});