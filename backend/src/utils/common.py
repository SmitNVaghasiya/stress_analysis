"""Common utility functions for the stress analysis application"""

import uuid
from datetime import datetime
from typing import Dict, Any, List


def generate_session_id() -> str:
    """Generate a unique session ID"""
    return str(uuid.uuid4())


def get_current_timestamp() -> str:
    """Get current timestamp in ISO format"""
    return datetime.now().isoformat()


def format_analysis_result(result_doc: Dict[str, Any]) -> Dict[str, Any]:
    """Format analysis result for API response"""
    analysis_data = result_doc.get("analysis", {})
    return {
        "session_id": result_doc["session_id"],
        "total_score": analysis_data.get("total_score"),
        "gender": analysis_data.get("gender"),
        "category_id": analysis_data.get("category_id"),
        "category_string": analysis_data.get("category_string"),
        "counselling_message": analysis_data.get("counselling_message"),
        "timestamp": result_doc.get("timestamp"),
        "responses": result_doc.get("responses", [])  # Include responses for detailed display
    }


def format_dashboard_response(response_doc: Dict[str, Any]) -> Dict[str, Any]:
    """Format response for dashboard display"""
    analysis = response_doc.get("analysis", {})
    return {
        "session_id": response_doc["session_id"],
        "user_email": response_doc.get("user_email"),
        "timestamp": response_doc["timestamp"],
        "total_score": analysis.get("total_score"),
        "gender": analysis.get("gender"),
        "category_id": analysis.get("category_id"),
        "category_string": analysis.get("category_string"),
        "counselling_message": analysis.get("counselling_message"),
        "response_count": len(response_doc.get("responses", []))
    }