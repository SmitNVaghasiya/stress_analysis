# 🚀 Deployment Guide

This guide explains how to deploy your Stress Analysis AI System to production using Vercel (Frontend) and Render (Backend).

## 🎯 Deployment Architecture

```
Users → Vercel (Frontend) → Render (Backend) → MongoDB Atlas (Database)
```

## 📋 Prerequisites

1. **Vercel Account** - [vercel.com](https://vercel.com)
2. **Render Account** - [render.com](https://render.com)
3. **MongoDB Atlas Account** - [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas)
4. **Groq API Key** - [console.groq.com](https://console.groq.com)

## 🗄️ MongoDB Atlas Setup

### 1. Create Cluster
1. Go to MongoDB Atlas
2. Create a new cluster (M0 free tier works for testing)
3. Note your connection string

### 2. Configure Database
1. Create a database (e.g., `stress_prediction`)
2. Create a collection (e.g., `result`)
3. Add database user with read/write permissions

### 3. Network Access
1. Add your Render service IP to whitelist
2. Or add `0.0.0.0/0` for testing (not recommended for production)

## ☁️ Backend Deployment (Render)

### 1. Create Web Service
1. Go to Render Dashboard
2. Click "New" → "Web Service"
3. Connect your GitHub repository
4. Set:
   - **Name**: `stress-analysis-backend`
   - **Runtime**: Python 3
   - **Build Command**: `pip install -r requirements.txt`
   - **Start Command**: `python main.py`
   - **Plan**: Free (or choose appropriate plan)

### 2. Environment Variables
Add these to Render environment variables:

```bash
GROQ_API_KEY=your_groq_api_key_here
MONGODB_URL=your_mongodb_atlas_connection_string
MONGODB_DATABASE=your_database_name
MONGODB_COLLECTION=your_collection_name
HOST=0.0.0.0
PORT=10000
EXPORT_DIR=exports
MAX_EXPORT_AGE_HOURS=24
```

Note: Render automatically sets the PORT to 10000

### 3. Health Check
Render will automatically check `http://your-service.onrender.com/health`

## 🌐 Frontend Deployment (Vercel)

### 1. Create Project
1. Go to Vercel Dashboard
2. Click "New Project"
3. Import your GitHub repository
4. Set:
   - **Framework**: Create React App (or Vite if using Vite)
   - **Root Directory**: `/frontend`

### 2. Environment Variables
No environment variables needed for frontend

### 3. Build Settings
Vercel should auto-detect:
- **Build Command**: `npm run build`
- **Output Directory**: `dist` (or `build` for Create React App)

### 4. Environment Variables for API
After deployment, add this to your frontend environment:
- **API_BASE_URL**: `https://your-render-service.onrender.com`

Update `frontend/src/utils/api.ts` to use this:
```javascript
const API_BASE_URL = process.env.API_BASE_URL || 'http://localhost:8000';
```

## 🔧 Post-Deployment Configuration

### 1. Update CORS Settings
In `backend/main.py`, update CORS to include your Vercel domain:

```python
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000", 
        "http://localhost:5173", 
        "http://localhost:8080",
        "https://your-vercel-app.vercel.app"  # Add your Vercel domain
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

### 2. Update Frontend API URL
In `frontend/src/utils/api.ts`, update the base URL:

```javascript
const API_BASE_URL = process.env.NODE_ENV === 'production' 
  ? 'https://your-render-service.onrender.com' 
  : 'http://localhost:8000';
```

## 📊 Monitoring & Scaling

### MongoDB Atlas Monitoring
1. Enable alerts for:
   - Connection spikes
   - Slow queries
   - Disk space
2. Set up performance advisor

### Render Monitoring
1. Enable alerts for:
   - High response times
   - Error rates
   - Memory usage
2. Set up custom domains

### Vercel Monitoring
1. Enable performance monitoring
2. Set up custom domains
3. Configure caching headers

## 🚀 Performance Optimization

### For 5-10k Responses
- **Free tier** should suffice
- **MongoDB M0** cluster works
- **No additional configuration** needed

### For 50-70k Responses
- **Upgrade Render plan** to handle more concurrent requests
- **MongoDB M10+** cluster for better performance
- **Add CDN** for static assets
- **Implement Redis caching** for frequent queries

## 🔍 Troubleshooting Production Issues

### Common Issues

1. **CORS Errors**
   - Ensure your Vercel domain is in CORS settings
   - Check if both services are running

2. **Database Connection Failed**
   - Verify MongoDB Atlas connection string
   - Check IP whitelist settings
   - Ensure database user credentials

3. **API Timeout Errors**
   - Increase timeout settings in Render
   - Check MongoDB query performance
   - Add database indexes if missing

4. **Export Functionality Issues**
   - Ensure `exports/` directory is writable
   - Check file system permissions
   - Verify session IDs are valid

### Logs & Debugging

1. **Render Logs**
   - View real-time logs in Render dashboard
   - Check for error messages
   - Monitor resource usage

2. **Vercel Logs**
   - Check build logs for deployment issues
   - Monitor client-side errors

3. **MongoDB Atlas Logs**
   - Check for connection issues
   - Monitor query performance

## 🧪 Load Testing Production

Before going live with high traffic:

```bash
# Update load test to use production URL
BASE_URL=https://your-render-service.onrender.com node load-test.js
```

Test scenarios:
- Light load (50 concurrent users)
- Medium load (200 concurrent users)
- Heavy load (500+ concurrent users)

Monitor:
- Response times
- Error rates
- Database performance
- Memory/CPU usage

## 🔐 Security Considerations

### MongoDB Atlas
- Use strong database user passwords
- Limit IP access to only necessary services
- Enable encryption at rest

### API Security
- Use HTTPS only
- Implement rate limiting (if needed)
- Validate all inputs

### Environment Variables
- Never commit .env files to repository
- Use platform-provided environment variable management
- Rotate API keys periodically

## 💰 Cost Estimation

### Free Tier (Testing/Low Volume)
- **Vercel**: Free
- **Render**: Free
- **MongoDB Atlas**: Free (M0 cluster)
- **Groq API**: Free tier available

### Production (50-70k Responses)
- **Vercel**: $20/month (Pro plan)
- **Render**: $7/month (Starter plan)
- **MongoDB Atlas**: $20-50/month (M10+ cluster)
- **Groq API**: $10-50/month (based on usage)

**Total**: $57-127/month

## 🔁 CI/CD Setup

### GitHub Actions (Optional)
Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy to Production

on:
  push:
    branches: [ main ]

jobs:
  deploy-backend:
    runs-on: ubuntu-latest
    steps:
      - name: Trigger Render Deployment
        run: |
          curl -X POST https://api.render.com/deploy/your-service-id \
            -H "Authorization: Bearer ${{ secrets.RENDER_API_KEY }}"

  deploy-frontend:
    runs-on: ubuntu-latest
    steps:
      - name: Trigger Vercel Deployment
        run: |
          curl -X POST https://api.vercel.com/v1/integrations/deploy \
            -H "Authorization: Bearer ${{ secrets.VERCEL_TOKEN }}"
```

## 🎉 Success!

Your Stress Analysis AI System is now ready for production deployment with:

- **Auto-scaling** backend on Render
- **Global CDN** frontend on Vercel
- **Persistent storage** on MongoDB Atlas
- **Auto-save functionality** for users
- **Load testing capabilities** for capacity planning

Monitor your services and scale as needed based on actual usage patterns.