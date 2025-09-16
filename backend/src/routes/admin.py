from fastapi import APIRouter, HTTPException, Query, Depends, status, Body
import uuid
from datetime import datetime, timedelta
import bcrypt
import os
from typing import List, Optional
from pymongo.errors import PyMongoError

from src.models.schemas import AdminLoginRequest, AdminCreateRequest, AdminResponse, BaseModel
from src.database.mongodb import get_collection
from src.utils.auth import get_current_admin, create_access_token
from src.utils.logging import log_info, log_error, log_exception, log_warning

router = APIRouter()

# Security configuration - Load from environment variables
JWT_EXPIRE = os.getenv("JWT_EXPIRE", "30m")
if JWT_EXPIRE.endswith('d'):
    # Days
    ACCESS_TOKEN_EXPIRE_MINUTES = int(JWT_EXPIRE[:-1]) * 24 * 60
elif JWT_EXPIRE.endswith('h'):
    # Hours
    ACCESS_TOKEN_EXPIRE_MINUTES = int(JWT_EXPIRE[:-1]) * 60
else:
    # Minutes (default)
    ACCESS_TOKEN_EXPIRE_MINUTES = int(JWT_EXPIRE[:-1]) if JWT_EXPIRE.endswith('m') else int(JWT_EXPIRE)

# Password hashing
def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return bcrypt.checkpw(plain_password.encode('utf-8'), hashed_password.encode('utf-8'))

@router.post("/api/admin/login")
async def admin_login(request: AdminLoginRequest):
    try:
        # Strip whitespace from email
        clean_email = request.email.strip()
        log_info(f"Admin login attempt for email: {clean_email}")
        
        # Get admins collection
        collection = get_collection()
        admins_collection = collection.database["admins"]
        
        # Find admin by email (try both with and without spaces)
        admin_doc = admins_collection.find_one({"email": clean_email})
        
        # If not found, try with spaces (backward compatibility)
        if not admin_doc:
            email_with_space = clean_email.replace("@", " @")
            admin_doc = admins_collection.find_one({"email": email_with_space})
        
        if not admin_doc:
            log_warning(f"Admin login failed - email not found: {clean_email}")
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Incorrect email or password",
            )
        
        # Verify password
        if not verify_password(request.password, admin_doc["password"]):
            log_warning(f"Admin login failed - invalid password for email: {clean_email}")
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Incorrect email or password",
            )
        
        # Check if password reset is required
        if admin_doc.get("password_reset_required", False):
            log_info(f"Password reset required for admin: {clean_email}")
            return {
                "message": "Login successful but password reset required",
                "admin": {
                    "id": str(admin_doc["_id"]),
                    "email": admin_doc["email"],
                    "permission_level": admin_doc["permission_level"]
                },
                "password_reset_required": True
            }
        
        # Update last login
        admins_collection.update_one(
            {"_id": admin_doc["_id"]},
            {"$set": {"last_login": datetime.now().isoformat()}}
        )
        
        access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
        access_token = create_access_token(
            data={"sub": clean_email}, expires_delta=access_token_expires
        )
        
        log_info(f"Admin login successful for email: {clean_email}")
        return {
            "message": "Login successful",
            "admin": {
                "id": str(admin_doc["_id"]),
                "email": admin_doc["email"],
                "permission_level": admin_doc["permission_level"]
            },
            "access_token": access_token,
            "token_type": "bearer"
        }
    except PyMongoError as e:
        log_exception(f"Database error during admin login: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Database error: {str(e)}")
    except Exception as e:
        log_exception(f"Login failed: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Login failed: {str(e)}")

@router.post("/api/admin/create")
async def create_admins(request: AdminCreateRequest, current_admin: str = Depends(get_current_admin)):
    try:
        log_info(f"Creating {len(request.emails)} new admins by admin: {current_admin}")
        
        # Get admins collection
        collection = get_collection()
        admins_collection = collection.database["admins"]
        
        created_admins = []
        for email in request.emails:
            # Check if admin already exists
            existing_admin = admins_collection.find_one({"email": email})
            if existing_admin:
                # Skip existing admins
                log_info(f"Skipping existing admin: {email}")
                continue
            
            # Generate random password
            import random
            import string
            password = ''.join(random.choices(string.ascii_letters + string.digits, k=12))
            hashed_password = hash_password(password)
            
            # Create admin document
            admin_doc = {
                "email": email,
                "password": hashed_password,
                "permission_level": request.permission_level,
                "created_at": datetime.now().isoformat(),
                "last_login": None
            }
            
            # Insert into database
            result = admins_collection.insert_one(admin_doc)
            
            created_admins.append({
                "id": str(result.inserted_id),
                "email": email,
                "permission_level": request.permission_level,
                "password": password,  # Return the plain text password for the creator
                "created_at": admin_doc["created_at"]
            })
        
        log_info(f"Successfully created {len(created_admins)} new admins by admin: {current_admin}")
        return {
            "message": f"Created {len(created_admins)} admins",
            "admins": created_admins
        }
    except PyMongoError as e:
        log_exception(f"Database error creating admins: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Database error: {str(e)}")
    except Exception as e:
        log_exception(f"Failed to create admins: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to create admins: {str(e)}")

@router.get("/api/admin/list")
async def list_admins(current_admin: str = Depends(get_current_admin)):
    try:
        log_info(f"Listing admins requested by admin: {current_admin}")
        
        # Get admins collection
        collection = get_collection()
        admins_collection = collection.database["admins"]
        
        # Fetch all admins (exclude password field)
        admin_docs = list(admins_collection.find({}, {"password": 0}))
        
        admins = []
        for doc in admin_docs:
            admins.append({
                "id": str(doc["_id"]),
                "email": doc["email"],
                "permission_level": doc["permission_level"],
                "created_at": doc["created_at"],
                "last_login": doc.get("last_login")
            })
        
        log_info(f"Successfully listed {len(admins)} admins for admin: {current_admin}")
        return {
            "admins": admins
        }
    except PyMongoError as e:
        log_exception(f"Database error listing admins: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Database error: {str(e)}")
    except Exception as e:
        log_exception(f"Failed to list admins: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to list admins: {str(e)}")

class PasswordResetRequest(BaseModel):
    email: str

class PasswordChangeRequest(BaseModel):
    current_password: str
    new_password: str

class PasswordResetConfirm(BaseModel):
    email: str
    new_password: str

@router.post("/api/admin/reset-password-request")
async def request_password_reset(request: PasswordResetRequest):
    try:
        log_info(f"Password reset requested for email: {request.email}")
        
        # Get admins collection
        collection = get_collection()
        admins_collection = collection.database["admins"]
        
        # Find admin by email
        admin_doc = admins_collection.find_one({"email": request.email})
        
        if not admin_doc:
            # Don't reveal if email exists or not for security
            log_info(f"Password reset request for non-existent email: {request.email}")
            return {"message": "If the email exists, a reset link has been sent"}
        
        # In a real application, you would send an email with a reset token
        # For this implementation, we'll just log that a reset was requested
        log_info(f"Password reset requested for admin: {request.email}")
        
        # Set password reset required flag
        admins_collection.update_one(
            {"_id": admin_doc["_id"]},
            {"$set": {"password_reset_required": True}}
        )
        
        return {"message": "If the email exists, a reset link has been sent"}
    except PyMongoError as e:
        log_exception(f"Database error during password reset request: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Database error: {str(e)}")
    except Exception as e:
        log_exception(f"Failed to process password reset request: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to process password reset request: {str(e)}")

@router.post("/api/admin/reset-password-confirm")
async def confirm_password_reset(request: PasswordResetConfirm):
    try:
        log_info(f"Password reset confirmation for email: {request.email}")
        
        # Get admins collection
        collection = get_collection()
        admins_collection = collection.database["admins"]
        
        # Find admin by email
        admin_doc = admins_collection.find_one({"email": request.email})
        
        if not admin_doc:
            log_warning(f"Password reset confirmation for non-existent email: {request.email}")
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid request",
            )
        
        # Validate new password
        if len(request.new_password) < 8:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="New password must be at least 8 characters long",
            )
        
        # Hash new password
        hashed_password = hash_password(request.new_password)
        
        # Update password and remove reset required flag
        admins_collection.update_one(
            {"_id": admin_doc["_id"]},
            {
                "$set": {
                    "password": hashed_password,
                    "password_reset_required": False
                }
            }
        )
        
        log_info(f"Password successfully reset for admin: {request.email}")
        return {"message": "Password successfully reset"}
    except PyMongoError as e:
        log_exception(f"Database error during password reset confirmation: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Database error: {str(e)}")
    except Exception as e:
        log_exception(f"Failed to confirm password reset: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to confirm password reset: {str(e)}")

@router.post("/api/admin/change-password")
async def change_password(request: PasswordChangeRequest, current_admin: str = Depends(get_current_admin)):
    try:
        log_info(f"Password change requested by admin: {current_admin}")
        
        # Get admins collection
        collection = get_collection()
        admins_collection = collection.database["admins"]
        
        # Find admin by email
        admin_doc = admins_collection.find_one({"email": current_admin})
        
        if not admin_doc:
            log_warning(f"Admin not found for password change: {current_admin}")
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Admin not found",
            )
        
        # Verify current password
        if not verify_password(request.current_password, admin_doc["password"]):
            log_warning(f"Invalid current password for admin: {current_admin}")
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid current password",
            )
        
        # Validate new password
        if len(request.new_password) < 8:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="New password must be at least 8 characters long",
            )
        
        # Hash new password
        hashed_password = hash_password(request.new_password)
        
        # Update password
        admins_collection.update_one(
            {"_id": admin_doc["_id"]},
            {
                "$set": {
                    "password": hashed_password,
                    "password_reset_required": False
                }
            }
        )
        
        log_info(f"Password successfully changed for admin: {current_admin}")
        return {"message": "Password successfully changed"}
    except PyMongoError as e:
        log_exception(f"Database error during password change: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Database error: {str(e)}")
    except Exception as e:
        log_exception(f"Failed to change password: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to change password: {str(e)}")