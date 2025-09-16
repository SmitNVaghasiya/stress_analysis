#!/usr/bin/env python3
"""
CLI script to create admin users securely.
This script should be used in production environments instead of auto-creating default admins.
"""

import os
import sys
import argparse
import getpass
from datetime import datetime

# Add the src directory to sys.path to allow importing modules
sys.path.append(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'src'))

import bcrypt
from pymongo import MongoClient
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

def connect_to_mongodb():
    """Connect to MongoDB using environment variables"""
    try:
        MONGODB_URL = os.getenv("MONGODB_URL")
        MONGODB_DATABASE = os.getenv("MONGODB_DATABASE")
        
        if not MONGODB_URL or not MONGODB_DATABASE:
            print("Error: MONGODB_URL and MONGODB_DATABASE must be set in environment variables")
            sys.exit(1)
            
        client = MongoClient(
            MONGODB_URL,
            maxPoolSize=50,
            minPoolSize=10,
            maxIdleTimeMS=30000,
            waitQueueTimeoutMS=5000,
            serverSelectionTimeoutMS=5000,
            connectTimeoutMS=10000,
            socketTimeoutMS=20000
        )
        
        db = client[MONGODB_DATABASE]
        return db
    except Exception as e:
        print(f"Error connecting to MongoDB: {e}")
        sys.exit(1)

def hash_password(password: str) -> str:
    """Hash a password using bcrypt"""
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

def validate_email(email: str) -> bool:
    """Basic email validation"""
    return "@" in email and "." in email

def validate_password(password: str) -> tuple[bool, str]:
    """Validate password complexity requirements"""
    if len(password) < 8:
        return False, "Password must be at least 8 characters long"
    
    if not any(c.isupper() for c in password):
        return False, "Password must contain at least one uppercase letter"
    
    if not any(c.islower() for c in password):
        return False, "Password must contain at least one lowercase letter"
    
    if not any(c.isdigit() for c in password):
        return False, "Password must contain at least one digit"
    
    if not any(c in "!@#$%^&*()_+-=[]{}|;:,.<>?" for c in password):
        return False, "Password must contain at least one special character"
    
    return True, "Password is valid"

def create_admin(db, email: str, password: str, permission_level: str = "full-access"):
    """Create a new admin user"""
    try:
        admins_collection = db["admins"]
        
        # Check if admin already exists
        existing_admin = admins_collection.find_one({"email": email})
        if existing_admin:
            print(f"Error: Admin with email {email} already exists")
            return False
        
        # Hash password
        hashed_password = hash_password(password)
        
        # Create admin document
        admin_doc = {
            "email": email,
            "password": hashed_password,
            "permission_level": permission_level,
            "created_at": datetime.now().isoformat(),
            "last_login": None,
            "password_reset_required": True  # Force password change on first login
        }
        
        # Insert into database
        result = admins_collection.insert_one(admin_doc)
        print(f"Successfully created admin user: {email}")
        print(f"Admin ID: {result.inserted_id}")
        print("Note: User will be required to change password on first login")
        return True
        
    except Exception as e:
        print(f"Error creating admin: {e}")
        return False

def main():
    parser = argparse.ArgumentParser(description="Create admin users for the stress analysis application")
    parser.add_argument("--email", required=True, help="Admin email address")
    parser.add_argument("--permission-level", choices=["read-only", "full-access"], 
                       default="full-access", help="Admin permission level")
    
    args = parser.parse_args()
    
    # Validate email
    if not validate_email(args.email):
        print("Error: Invalid email address")
        sys.exit(1)
    
    # Get password securely
    password = getpass.getpass("Enter password for the new admin: ")
    confirm_password = getpass.getpass("Confirm password: ")
    
    if password != confirm_password:
        print("Error: Passwords do not match")
        sys.exit(1)
    
    # Validate password
    is_valid, message = validate_password(password)
    if not is_valid:
        print(f"Error: {message}")
        sys.exit(1)
    
    # Connect to database
    db = connect_to_mongodb()
    
    # Create admin
    success = create_admin(db, args.email, password, args.permission_level)
    
    if success:
        print("Admin user created successfully!")
        sys.exit(0)
    else:
        print("Failed to create admin user")
        sys.exit(1)

if __name__ == "__main__":
    main()