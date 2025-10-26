# 🚀 GitHub Setup and Railway Deployment Instructions

## Step 1: Create GitHub Repository

1. Go to [GitHub.com](https://github.com) and sign in
2. Click the "+" icon in the top right, then "New repository"
3. Repository name: `RepoMix-remote-API`
4. Description: `A Node.js API that processes GitHub repositories using repomix`
5. Set to **Public**
6. **DO NOT** initialize with README (we already have one)
7. Click "Create repository"

## Step 2: Push Code to GitHub

Copy and run these commands in your terminal:

```bash
# Add the GitHub remote (replace YOUR_USERNAME with your GitHub username)
git remote add origin https://github.com/YOUR_USERNAME/RepoMix-remote-API.git

# Push to GitHub
git branch -M main
git push -u origin main
```

## Step 3: Deploy to Railway

1. Visit [railway.app](https://railway.app)
2. Sign in with your GitHub account
3. Click "New Project"
4. Select "Deploy from GitHub repo"
5. Choose your `RepoMix-remote-API` repository
6. Railway will automatically:
   - Detect it's a Node.js project
   - Install dependencies (`npm install`)
   - Start the app (`npm start`)
7. Your API will be live at: `https://[random-name].railway.app`

## Step 4: Test Your Deployed API

Once deployed, test it with:

```bash
# Test the root endpoint
curl https://your-app-name.railway.app/

# Test processing a repository
curl -X POST https://your-app-name.railway.app/process \
  -H "Content-Type: application/json" \
  -d '{"githubUrl": "https://github.com/microsoft/calculator"}' \
  --output calculator_repo.txt
```

## Environment Variables (Railway will set automatically)

- `PORT`: Railway automatically sets this
- No other environment variables needed

## 🎉 Your API Features

- ✅ Process any public GitHub repository
- ✅ Generate compressed text files
- ✅ REST API with JSON responses
- ✅ Automatic file cleanup
- ✅ Input validation
- ✅ CORS enabled
- ✅ Web testing interface at `/test.html`

## 📋 Next Steps After Deployment

1. Update your README.md with the actual Railway URL
2. Test all endpoints
3. Share your API with others!

Your API will be accessible worldwide once deployed to Railway! 🌍