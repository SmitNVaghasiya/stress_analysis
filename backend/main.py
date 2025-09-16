import sys
import os

# Add the src directory to sys.path to allow importing modules
sys.path.append(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'src'))

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import uvicorn
from dotenv import load_dotenv
import bcrypt
from datetime import datetime

# Load environment variables
load_dotenv()

# Import routes
from src.routes.public import router as public_router
from src.routes.admin import router as admin_router
from src.routes.dashboard import router as dashboard_router
from src.database.mongodb import get_collection

app = FastAPI(
    title="Stress Analysis API",
    description="AI-powered stress analysis with ML and LLM integration - Updated for JSON format",
    version="2.0.0"
)

# CORS middleware - Updated to include frontend port 8080
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5173", "http://localhost:8080", "*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(public_router)
app.include_router(admin_router)
app.include_router(dashboard_router)

@app.on_event("startup")
async def startup_event():
    """Application startup event - no default admin creation"""
    print("Application started successfully")
    # Note: In production, admins should be created via CLI script or first-time setup wizard
    # Default admin creation with hardcoded credentials has been removed for security reasons

if __name__ == "__main__":
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8020,
        reload=True
    )