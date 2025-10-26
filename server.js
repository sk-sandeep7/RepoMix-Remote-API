import express from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { runCli } from 'repomix';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static('.'));

// Clone and process a GitHub repo
async function processRemoteRepo(repoUrl) {
  const timestamp = Date.now();
  const outputFileName = `output_${timestamp}.txt`;
  
  const options = {
    remote: repoUrl,
    output: outputFileName,
    compress: true
  };
  
  try {
    await runCli(['.'], process.cwd(), options);
    return outputFileName;
  } catch (error) {
    console.error('Error processing repository:', error);
    throw error;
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

app.post('/process', async (req, res) => {
  try {
    const { githubUrl } = req.body;
    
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

    console.log(`Processing repository: ${githubUrl}`);
    
    // Process the repository
    const outputFileName = await processRemoteRepo(githubUrl);
    const outputPath = path.join(process.cwd(), outputFileName);
    
    // Check if file exists
    if (!fs.existsSync(outputPath)) {
      return res.status(500).json({ error: 'Failed to generate output file' });
    }

    // Send file as download
    res.download(outputPath, `${path.basename(githubUrl)}_repomix.txt`, (err) => {
      if (err) {
        console.error('Error sending file:', err);
        if (!res.headersSent) {
          res.status(500).json({ error: 'Error sending file' });
        }
      }
      
      // Clean up the file after sending
      setTimeout(() => {
        try {
          if (fs.existsSync(outputPath)) {
            fs.unlinkSync(outputPath);
            console.log(`Cleaned up file: ${outputFileName}`);
          }
        } catch (cleanupError) {
          console.error('Error cleaning up file:', cleanupError);
        }
      }, 1000);
    });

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