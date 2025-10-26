# 🐳 Docker Deployment Guide

## Docker Commands

### Build the Docker Image
```bash
docker build -t repomix-remote-api .
```

### Run the Container Locally
```bash
# Run on port 3000
docker run -p 3000:3000 repomix-remote-api

# Run on custom port (e.g., 8080)
docker run -p 8080:3000 -e PORT=3000 repomix-remote-api

# Run in detached mode
docker run -d -p 3000:3000 --name repomix-api repomix-remote-api
```

### Docker Compose (Optional)
Create a `docker-compose.yml` file:

```yaml
version: '3.8'
services:
  repomix-api:
    build: .
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - PORT=3000
    restart: unless-stopped
```

Then run:
```bash
docker-compose up -d
```

## Deployment Options

### 1. Railway with Docker
Railway automatically detects the Dockerfile and uses it for deployment.

### 2. Docker Hub
```bash
# Tag for Docker Hub
docker tag repomix-remote-api yourusername/repomix-remote-api

# Push to Docker Hub
docker push yourusername/repomix-remote-api
```

### 3. Other Container Platforms
- **Heroku**: Uses Dockerfile automatically
- **Google Cloud Run**: Deploy with `gcloud run deploy`
- **AWS ECS**: Use with task definitions
- **Azure Container Instances**: Deploy directly

## Container Features

- ✅ **Lightweight**: Based on Alpine Linux
- ✅ **Secure**: Runs as non-root user
- ✅ **Optimized**: Production dependencies only
- ✅ **Portable**: Runs anywhere Docker runs
- ✅ **Scalable**: Easy to scale horizontally

## Environment Variables

- `PORT`: Server port (default: 3000)
- `NODE_ENV`: Environment (default: production)

## Health Check

Test if the container is running:
```bash
curl http://localhost:3000/
```

Your API will be containerized and ready for deployment! 🚀