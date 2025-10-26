# RepoMix Remote API

A Node.js API that processes GitHub repositories and returns their contents as compressed text files using repomix.

## 🚀 Features

- Process any public GitHub repository
- Generate compressed text files containing repository contents
- Simple REST API with JSON responses
- Automatic file cleanup after download
- Input validation for GitHub URLs
- Cross-origin resource sharing (CORS) enabled

## 📡 Live API

The API is deployed and ready to use at: [Your Railway URL will appear here after deployment]

## 🛠️ Installation

1. Clone the repository:
```bash
git clone https://github.com/[username]/RepoMix-remote-API.git
cd RepoMix-remote-API
```

2. Install dependencies:
```bash
npm install
```

3. Start the server:
```bash
npm start
```

The server will start on port 3000 by default, or use the PORT environment variable.

## 📖 API Usage

### Get API Information
```http
GET /
```

### Process GitHub Repository
```http
POST /process
Content-Type: application/json

{
  "githubUrl": "https://github.com/username/repository"
}
```

#### Example with curl:
```bash
curl -X POST https://your-api-url.railway.app/process \
  -H "Content-Type: application/json" \
  -d '{"githubUrl": "https://github.com/microsoft/calculator"}' \
  --output calculator_repo.txt
```

#### Example with JavaScript fetch:
```javascript
const response = await fetch('https://your-api-url.railway.app/process', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    githubUrl: 'https://github.com/microsoft/calculator'
  })
});

if (response.ok) {
  const blob = await response.blob();
  // Handle the downloaded file
}
```

## 📋 Response

- **Success**: Returns the processed repository as a downloadable .txt file
- **Error**: Returns JSON with error message and details

## 🔧 Dependencies

- **express**: Web framework for Node.js
- **repomix**: Repository processing tool
- **cors**: Cross-origin resource sharing middleware

## 🌍 Environment Variables

- `PORT`: Server port (default: 3000)

## 🚀 Deployment

### Railway Deployment

1. Connect your GitHub repository to Railway
2. Set the start command: `npm start`
3. Deploy automatically on push

### Local Development

```bash
npm run dev
```

## 📝 Notes

- Only supports public GitHub repositories
- Generated files are automatically cleaned up after download
- Processing time depends on repository size
- GitHub URL format: `https://github.com/username/repository`

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## 📄 License

MIT License - see LICENSE file for details