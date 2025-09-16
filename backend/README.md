# Stress Analysis Backend

This is the backend for the Stress Analysis application. All source code has been moved to the `src` directory for better organization.

## Project Structure

```
backend/
├── src/                  # Source code (see src/README.md for details)
├── venv/                 # Virtual environment (not in version control)
├── exports/              # Generated export files
├── .env                  # Environment variables
├── .gitignore            # Git ignore file
├── main.py               # Application entry point
└── requirements.txt      # Python dependencies
```

## Getting Started

1. Create a virtual environment:
   ```
   python -m venv venv
   ```

2. Activate the virtual environment:
   - Windows: `venv\Scripts\activate`
   - macOS/Linux: `source venv/bin/activate`

3. Install dependencies:
   ```
   pip install -r requirements.txt
   ```

4. Set up environment variables in `.env` file (see `env.example` for reference)
   - Required: GROQ_API_KEY, MONGODB_URL, MONGODB_DATABASE, MONGODB_COLLECTION, JWT_SECRET
   - Optional: EMAIL_USER, EMAIL_APP_PASSWORD, EMAIL_FROM, EXPORT_DIR, MAX_EXPORT_AGE_HOURS

5. Run the application:
   ```
   python main.py
   ```

The application will start on `http://localhost:8020` by default.

## API Documentation

Once the server is running, you can access the API documentation at:
- Swagger UI: `http://localhost:8020/docs`
- ReDoc: `http://localhost:8020/redoc`

## Admin Features

The backend includes a comprehensive admin system:
- Admin authentication with JWT tokens
- Dashboard for viewing statistics and responses
- Detailed response analysis
- User management for creating new admins
- Export functionality for CSV and PDF reports

## Default Admin Account

On first startup, a default admin account is automatically created:
- Email: smitvaghasiya11280@gmail.com
- Password: 123456

You can change these credentials after first login.

## Environment Variables

Key environment variables:
- `GROQ_API_KEY`: Required for LLM functionality
- `MONGODB_URL`: MongoDB Atlas connection string
- `MONGODB_DATABASE`: Database name
- `MONGODB_COLLECTION`: Collection name
- `JWT_SECRET`: Secret key for admin authentication
- `JWT_EXPIRE`: Token expiration (e.g., "30d" for 30 days)
- `EXPORT_DIR`: Directory for export files (default: "exports")
- `MAX_EXPORT_AGE_HOURS`: Export file retention (default: 24 hours)

## Performance & Monitoring

- Connection pooling for MongoDB
- Database indexes for optimized queries
- Detailed logging for debugging and monitoring
- Health check endpoints for uptime monitoring