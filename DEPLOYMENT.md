# Deployment Guide

## Frontend Deployment (Vercel)

### Prerequisites
1. A Vercel account
2. The project repository hosted on GitHub, GitLab, or Bitbucket

### Deployment Steps

1. Go to [Vercel Dashboard](https://vercel.com/dashboard)
2. Click "New Project"
3. Import your repository
4. Configure the project:
   - Framework Preset: Vite
   - Build Command: `npm run build`
   - Output Directory: `dist`
   - Install Command: `npm install`
5. Set environment variables in the "Environment Variables" section:
   - `VITE_API_BASE_URL`: Your backend URL (e.g., https://your-backend.onrender.com)
6. Click "Deploy"

### Environment Variables
The frontend uses the following environment variables:
- `VITE_API_BASE_URL`: The base URL for the backend API (defaults to http://localhost:8020 in development)

## Backend Deployment (Render)

### Prerequisites
1. A Render account
2. MongoDB Atlas account (or any MongoDB service)
3. The project repository hosted on GitHub, GitLab, or Bitbucket

### Deployment Steps

1. Go to [Render Dashboard](https://dashboard.render.com/)
2. Click "New Web Service"
3. Connect your repository
4. Configure the service:
   - Name: stress-analysis-backend
   - Runtime: Python 3
   - Root Directory: `backend`
   - Build Command: `pip install -r requirements.txt`
   - Start Command: `uvicorn main:app --host 0.0.0.0 --port $PORT`
5. Set environment variables in the "Environment Variables" section:
   - `MONGODB_URL`: Your MongoDB connection string
   - `MONGODB_DATABASE`: Your MongoDB database name
   - `MONGODB_COLLECTION`: Your MongoDB collection name
   - `JWT_SECRET`: A secure secret key for JWT tokens
   - `JWT_EXPIRE`: JWT token expiration time (e.g., 30d)
   - `EMAIL_USER`: Your email for SMTP
   - `EMAIL_APP_PASSWORD`: Your email app password
   - `EMAIL_FROM`: Sender email address
   - `EXPORT_DIR`: Directory for export files (e.g., exports)
   - `MAX_EXPORT_AGE_HOURS`: Maximum age for export files (e.g., 24)
   - `ALLOWED_ORIGINS`: CORS allowed origins (comma-separated)
6. Click "Create Web Service"

### Environment Variables
The backend requires the following environment variables:
- `MONGODB_URL`: MongoDB connection string
- `MONGODB_DATABASE`: MongoDB database name
- `MONGODB_COLLECTION`: MongoDB collection name
- `JWT_SECRET`: Secret key for JWT token generation
- `JWT_EXPIRE`: JWT token expiration time
- `EMAIL_USER`: Email user for SMTP
- `EMAIL_APP_PASSWORD`: Email app password for SMTP
- `EMAIL_FROM`: Sender email address
- `EXPORT_DIR`: Directory for export files
- `MAX_EXPORT_AGE_HOURS`: Maximum age for export files
- `ALLOWED_ORIGINS`: CORS allowed origins (comma-separated)

## Post-Deployment

After deploying both services:

1. Update the frontend's `VITE_API_BASE_URL` environment variable to point to your deployed backend URL
2. Redeploy the frontend to apply the new environment variable
3. Test the application by accessing the frontend URL and submitting a questionnaire
4. Verify that the backend is correctly processing requests and storing data in MongoDB
5. Test the admin dashboard functionality:
   - Access the admin login at `/admin/login`
   - Use the default admin credentials (smitvaghasiya11280@gmail.com / 123456)
   - Navigate to the dashboard to view responses
   - Click "View Details" to see individual response details
   - Test PDF/CSV export functionality

## Admin Dashboard Features

The deployed application includes a comprehensive admin dashboard with the following features:

1. **Dashboard Overview**: Statistics on total responses, unique users, and response categories
2. **Response Management**: View all submitted responses with filtering and sorting capabilities
3. **Detailed Analysis**: Click "View Details" to see complete stress analysis for any response
4. **Export Functionality**: Download individual response reports in PDF or CSV format
5. **User Management**: Create and manage admin accounts with different permission levels
6. **Real-time Updates**: Dashboard automatically refreshes with new submissions

## Troubleshooting

### Common Issues

1. **Admin Login Failed**: 
   - Ensure the default admin account exists (created automatically on first startup)
   - Check backend logs for authentication errors
   - Verify JWT_SECRET is properly configured

2. **View Details Not Working**:
   - Check that the backend `/api/dashboard/responses/{session_id}` endpoint is accessible
   - Verify MongoDB connection and data integrity

3. **Export Failures**:
   - Ensure EXPORT_DIR exists and is writable
   - Check backend logs for export service errors

4. **CORS Issues**:
   - Verify ALLOWED_ORIGINS includes your frontend URL
   - Check browser console for CORS errors

### Monitoring

- Monitor Render dashboard for application health
- Check MongoDB Atlas for database performance
- Review backend logs for error patterns
- Set up alerts for high error rates or performance degradation