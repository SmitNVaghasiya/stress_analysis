from fastapi import APIRouter, HTTPException, Query, Depends, status
from datetime import datetime, timedelta
from typing import List, Optional
from pymongo.errors import PyMongoError

from src.database.mongodb import get_collection
from src.utils.auth import get_current_admin
from src.utils.common import format_dashboard_response
from src.utils.logging import log_info, log_error, log_exception

router = APIRouter()

@router.get("/api/dashboard/statistics")
async def get_dashboard_statistics(current_admin: str = Depends(get_current_admin)):
    try:
        log_info(f"Retrieving dashboard statistics for admin: {current_admin}")
        
        collection = get_collection()
        total_responses = collection.count_documents({})
        
        # Get recent responses (last 7 days)
        seven_days_ago = (datetime.now() - timedelta(days=7)).isoformat()
        recent_responses = collection.count_documents({
            "timestamp": {"$gte": seven_days_ago}
        })
        
        # Get responses with email
        responses_with_email = collection.count_documents({
            "user_email": {"$exists": True, "$ne": None}
        })
        
        # Get unique users (based on email)
        pipeline = [
            {"$match": {"user_email": {"$exists": True, "$ne": None}}},
            {"$group": {"_id": "$user_email"}},
            {"$count": "unique_users"}
        ]
        unique_users_result = list(collection.aggregate(pipeline))
        unique_users = unique_users_result[0]["unique_users"] if unique_users_result else 0
        
        # Get category statistics
        category_pipeline = [
            {"$group": {
                "_id": "$analysis.category_string",
                "count": {"$sum": 1},
                "avg_score": {"$avg": "$analysis.total_score"}
            }}
        ]
        category_stats = list(collection.aggregate(category_pipeline))
        
        # Get gender statistics
        gender_pipeline = [
            {"$group": {
                "_id": "$analysis.gender",
                "count": {"$sum": 1},
                "avg_score": {"$avg": "$analysis.total_score"}
            }}
        ]
        gender_stats = list(collection.aggregate(gender_pipeline))
        
        log_info(f"Successfully retrieved dashboard statistics for admin: {current_admin}")
        return {
            "total_responses": total_responses,
            "category_statistics": category_stats,
            "gender_statistics": gender_stats,
            "recent_responses": recent_responses,
            "responses_with_email": responses_with_email,
            "unique_users": unique_users
        }
    except PyMongoError as e:
        log_exception(f"Database error retrieving dashboard statistics: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Database error: {str(e)}")
    except Exception as e:
        log_exception(f"Failed to get statistics: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to get statistics: {str(e)}")

@router.get("/api/dashboard/responses")
async def get_dashboard_responses(
    page: int = 1,
    limit: int = 20,
    search: str = "",
    sort_by: str = "timestamp",
    sort_order: str = "desc",
    current_admin: str = Depends(get_current_admin)
):
    try:
        log_info(f"Retrieving dashboard responses for admin: {current_admin}, page: {page}, limit: {limit}")
        
        collection = get_collection()
        
        # Build query
        query = {}
        if search:
            query["$text"] = {"$search": search}
        
        # Build sort
        sort_direction = -1 if sort_order == "desc" else 1
        sort = [(sort_by, sort_direction)]
        
        # Get responses
        skip = (page - 1) * limit
        responses = list(collection.find(query).sort(sort).skip(skip).limit(limit))
        
        # Get total count
        total_count = collection.count_documents(query)
        
        # Format responses using common utility
        formatted_responses = [format_dashboard_response(response) for response in responses]
        
        log_info(f"Successfully retrieved {len(responses)} dashboard responses for admin: {current_admin}")
        return {
            "responses": formatted_responses,
            "total_count": total_count,
            "page": page,
            "limit": limit,
            "total_pages": (total_count + limit - 1) // limit
        }
    except PyMongoError as e:
        log_exception(f"Database error retrieving dashboard responses: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Database error: {str(e)}")
    except Exception as e:
        log_exception(f"Failed to get responses: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to get responses: {str(e)}")

@router.get("/api/dashboard/responses/{session_id}")
async def get_dashboard_response_detail(
    session_id: str,
    current_admin: str = Depends(get_current_admin)
):
    try:
        log_info(f"Retrieving dashboard response detail for admin: {current_admin}, session_id: {session_id}")
        
        collection = get_collection()
        response = collection.find_one({"session_id": session_id})

        if not response:
            log_warning(f"Response not found for session {session_id}")
            raise HTTPException(status_code=404, detail="Response not found")

        # Format response with full details including responses data
        formatted_response = {
            "session_id": response["session_id"],
            "user_email": response.get("user_email"),
            "timestamp": response["timestamp"],
            "total_score": response["analysis"].get("total_score"),
            "gender": response["analysis"].get("gender"),
            "category_id": response["analysis"].get("category_id"),
            "category_string": response["analysis"].get("category_string"),
            "counselling_message": response["analysis"].get("counselling_message"),
            "responses": response.get("responses", [])  # Include full responses data for detailed view
        }
        
        log_info(f"Successfully retrieved response detail for session {session_id}")
        return formatted_response
    except PyMongoError as e:
        log_exception(f"Database error retrieving response detail: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Database error: {str(e)}")
    except Exception as e:
        log_exception(f"Failed to get response detail: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to get response detail: {str(e)}")