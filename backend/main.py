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
    """Create initial admin user if it doesn't exist"""
    try:
        # Get admins collection
        collection = get_collection()
        admins_collection = collection.database["admins"]
        
        # Check if admin user exists (with or without space in email)
        admin_email = "smitvaghasiya11280@gmail.com"
        existing_admin = admins_collection.find_one({"email": {"$regex": "smitvaghasiya11280"}})
        
        if not existing_admin:
            # Create initial admin user
            password = "123456"
            hashed_password = bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')
            
            admin_doc = {
                "email": admin_email,
                "password": hashed_password,
                "permission_level": "full-access",
                "created_at": datetime.now().isoformat(),
                "last_login": None
            }
            
            admins_collection.insert_one(admin_doc)
            print(f"Created initial admin user: {admin_email}")
        else:
            # Fix email if it has space
            if " " in existing_admin["email"]:
                corrected_email = existing_admin["email"].replace(" ", "")
                admins_collection.update_one(
                    {"_id": existing_admin["_id"]},
                    {"$set": {"email": corrected_email}}
                )
                print(f"Fixed admin email from '{existing_admin['email']}' to '{corrected_email}'")
            else:
                print(f"Admin user already exists: {existing_admin['email']}")
    except Exception as e:
        print(f"Error creating initial admin user: {e}")

if __name__ == "__main__":
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8020,
        reload=True
    )