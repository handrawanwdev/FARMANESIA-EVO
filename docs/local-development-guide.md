# FARMANESIA-EVO Local Development Guide

This guide explains how to set up and run the FARMANESIA-EVO frontend locally while integrating with a backend server.

## Table of Contents

- [Prerequisites](#prerequisites)
- [Setting Up the Local Frontend](#setting-up-the-local-frontend)
- [Connecting to Different Backend Environments](#connecting-to-different-backend-environments)
- [Common Issues](#common-issues)
- [Advanced Configuration](#advanced-configuration)

## Prerequisites

Before starting the local frontend development, ensure you have:

- Node.js 16+ and npm 8+ installed
- Access to the backend server (development, staging, or production)
- Git repository cloned locally

## Setting Up the Local Frontend

The FARMANESIA-EVO frontend can be started locally with the following steps:

1. **Install dependencies**

```bash
npm install
```

2. **Start the frontend with backend integration**

Use the provided script to start the frontend while connecting to a specific backend:

```bash
./start-local-frontend.sh [BACKEND_URL]
```

Where `[BACKEND_URL]` is the URL of the backend server (e.g., https://api.farmanesia.id, https://dev-api.farmanesia.id).

If no backend URL is provided, it defaults to `https://api.farmanesia.id`.

3. **Access the application**

Once started, the frontend will be available at:

```
http://localhost:7073
```

## Connecting to Different Backend Environments

You can connect the local frontend to different backend environments:

- **Production backend**:
  ```bash
  ./start-local-frontend.sh https://api.farmanesia.id
  ```

- **Development backend**:
  ```bash
  ./start-local-frontend.sh https://dev-api.farmanesia.id
  ```

- **Staging backend**:
  ```bash
  ./start-local-frontend.sh https://staging-api.farmanesia.id
  ```

- **Local backend** (if you're running the backend locally):
  ```bash
  ./start-local-frontend.sh http://localhost:3000
  ```

## Common Issues

### Port Already in Use

If you encounter an error like `Error: listen EADDRINUSE: address already in use :::7073`, it means port 7073 is already in use. You can:

1. Close the application using that port
2. Edit `start-local-frontend.sh` to use a different port:

```bash
# Change this line
npx next dev --port=7073
# To use a different port, e.g.:
npx next dev --port=7074
```

### API Connection Issues

If you're having trouble connecting to the backend API:

1. Ensure the backend server is running and accessible
2. Check network connectivity and firewall settings
3. Verify the backend URL is correct
4. Check browser console for CORS-related errors

## Advanced Configuration

### Modifying API Proxy Settings

The API proxy is configured in `next.config.mjs`. If you need to modify the proxy behavior:

```javascript
// In next.config.mjs
async rewrites() {
  return [
    {
      source: '/api/:path*',
      destination: `${API_SERVER}/api/:path*` // Proxy API requests to backend
    }
  ];
}
```

### Adding Environment Variables

If you need additional environment variables:

1. Create an `.env.local` file (not committed to git)
2. Add your variables there
3. Access them in code via `process.env.YOUR_VARIABLE`

Remember that only variables prefixed with `NEXT_PUBLIC_` will be available in the browser.
