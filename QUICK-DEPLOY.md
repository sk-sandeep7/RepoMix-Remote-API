# 🚀 Quick Deployment Commands

## GitHub Repository Creation & Push

1. **First, create the repository on GitHub:**
   - Go to https://github.com/new
   - Repository name: `RepoMix-remote-API`
   - Description: `A Node.js API that processes GitHub repositories using repomix`
   - Make it **Public**
   - Click "Create repository"

2. **Then run these commands in your terminal:**

```bash
# Add GitHub remote (replace sk-sandeep7 with your actual GitHub username if different)
git remote add origin https://github.com/sk-sandeep7/RepoMix-remote-API.git

# Rename branch to main
git branch -M main

# Push to GitHub
git push -u origin main
```

## Railway Deployment

1. Go to https://railway.app
2. Sign in with GitHub
3. Click "New Project" → "Deploy from GitHub repo"
4. Select `RepoMix-remote-API`
5. Railway will automatically deploy!

## Test Commands (after deployment)

```bash
# Replace YOUR-APP-URL with your actual Railway URL
export API_URL="https://your-app-name.railway.app"

# Test API info
curl $API_URL/

# Test repository processing
curl -X POST $API_URL/process \
  -H "Content-Type: application/json" \
  -d '{"githubUrl": "https://github.com/microsoft/calculator"}' \
  --output calculator_repo.txt
```

## Your Project Structure
```
RepoMix-remote-API/
├── server.js           # Main API server
├── package.json        # Dependencies & scripts
├── README.md          # Documentation
├── test.html          # Web testing interface
├── example-usage.js   # Usage examples
├── DEPLOY.md          # Deployment guide
├── LICENSE            # MIT License
└── .gitignore         # Git ignore rules
```

Ready to deploy! 🚀