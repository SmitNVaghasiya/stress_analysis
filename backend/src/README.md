# Stress Analysis Backend

This is the backend for the Stress Analysis application, organized in a src directory structure.

## Project Structure

```
src/
├── data/                 # Static data files (questions.json)
├── database/             # Database connection and utilities
├── models/               # Pydantic models and schemas
├── routes/               # API route definitions
├── services/             # Business logic and services
├── test/                 # Test files
└── utils/                # Utility functions
```

## API Endpoints

### Public Routes
- `GET /` - Health check
- `GET /health` - Health check with timestamp
- `POST /api/submit-questionnaire` - Submit questionnaire responses
- `GET /api/results/{session_id}` - Get analysis results by session ID
- `POST /api/export/{format}` - Export results in CSV or PDF format

### Admin Routes
- `POST /api/admin/login` - Admin login
- `POST /api/admin/create` - Create new admins
- `GET /api/admin/list` - List all admins

### Dashboard Routes
- `GET /api/dashboard/statistics` - Get dashboard statistics
- `GET /api/dashboard/responses` - Get paginated responses
- `GET /api/dashboard/responses/{session_id}` - Get detailed response information
- `GET /api/dashboard/user-history/{email}` - Get user history

## Environment Variables

The application uses the following environment variables (defined in .env):

- `MONGODB_URL` - MongoDB connection string
- `MONGODB_DATABASE` - MongoDB database name
- `MONGODB_COLLECTION` - MongoDB collection name
- `JWT_SECRET` - Secret key for JWT token generation
- `JWT_EXPIRE` - JWT token expiration time
- `EMAIL_USER` - Email user for SMTP
- `EMAIL_APP_PASSWORD` - Email app password for SMTP
- `EMAIL_FROM` - Sender email address
- `HOST` - Server host
- `PORT` - Server port
- `EXPORT_DIR` - Directory for export files
- `MAX_EXPORT_AGE_HOURS` - Maximum age for export files
- `ALLOWED_ORIGINS` - CORS allowed origins