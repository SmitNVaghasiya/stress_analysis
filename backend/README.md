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

5. Run the application:
   ```
   python main.py
   ```

The application will start on `http://localhost:8020` by default.

## API Documentation

Once the server is running, you can access the API documentation at:
- Swagger UI: `http://localhost:8020/docs`
- ReDoc: `http://localhost:8020/redoc`