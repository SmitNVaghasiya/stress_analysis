import sys
import os

# Add the parent directory to sys.path to allow importing 'backend' as a package
sys.path.append(os.path.dirname(os.path.abspath(__file__)))
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from fastapi import FastAPI, HTTPException, Query, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
import uvicorn
import os
from datetime import datetime
import uuid

from backend.database.mongodb import get_collection
from backend.models.schemas import QuestionnaireInput, AnalysisResult
from backend.services.stress_analyzer import analyze_stress
from services.export_service import ExportService # Keep this if export_service.py exists and is updated
from pymongo.errors import PyMongoError
from bson.objectid import ObjectId # For fetching by ObjectId if needed

app = FastAPI(
    title="Stress Analysis API",
    description="AI-powered stress analysis with ML and LLM integration - Updated for JSON format",
    version="2.0.0"
)

# CORS middleware - Updated to include frontend port 8080
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5173", "http://localhost:8080", "*"],  # Added port 8080
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
async def root():
    return {"message": "Stress Analysis API v2.0 is running! - Updated for JSON format"}

@app.get("/health")
async def health_check():
    return {"status": "healthy", "timestamp": datetime.now().isoformat(), "version": "2.0.0"}

@app.post("/api/export/{format}")
async def export_results(
    format: str,
    session_id: str = Query(..., description="Session ID for export"),
):
    try:
        if format not in ["csv", "pdf"]:
            raise HTTPException(status_code=400, detail="Invalid format. Use 'csv' or 'pdf'")

        collection = get_collection()
        result_doc = collection.find_one({"session_id": session_id})

        if not result_doc:
            raise HTTPException(status_code=404, detail="Results not found")

        # Convert ObjectId to string for JSON serialization if needed later
        result_doc["_id"] = str(result_doc["_id"])

        export_service = ExportService()

        if format == "csv":
            file_path = await export_service.export_to_csv(result_doc, session_id)
        else:
            file_path = await export_service.export_to_pdf(result_doc, session_id)

        return FileResponse(
            path=file_path,
            filename=f"stress_analysis_{session_id}.{format}",
            media_type="application/octet-stream"
        )

    except PyMongoError as e:
        raise HTTPException(status_code=500, detail=f"Database error during export: {str(e)}")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Export failed: {str(e)}")

@app.post("/api/submit-questionnaire", response_model=AnalysisResult)
async def submit_questionnaire(
    questionnaire_input: QuestionnaireInput
):
    try:
        session_id = str(uuid.uuid4())
        timestamp = datetime.now().isoformat()

        # Analyze stress using the new logic
        # Convert Pydantic models to dictionaries for the analyzer
        responses_dicts = [res.dict() for res in questionnaire_input.responses]
        analysis_data = analyze_stress(responses_dicts)

        # Prepare data for MongoDB
        result_to_save = {
            "session_id": session_id,
            "timestamp": timestamp,
            "responses": [res.dict() for res in questionnaire_input.responses], # Store raw responses
            "analysis": analysis_data # Store analysis results
        }

        collection = get_collection()
        collection.insert_one(result_to_save) # Use await for async operation

        # Return the analysis result in the expected format
        return AnalysisResult(
            session_id=session_id,
            total_score=analysis_data["total_score"],
            gender=analysis_data["gender"],
            category_id=analysis_data["category_id"],
            category_string=analysis_data["category_string"],
            counselling_message=analysis_data["counselling_message"],
            timestamp=timestamp
        )

    except PyMongoError as e:
        raise HTTPException(status_code=500, detail=f"Database error: {str(e)}")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error processing questionnaire: {str(e)}")


@app.get("/api/results/{session_id}", response_model=AnalysisResult)
async def get_analysis_results(session_id: str):
    try:
        # Check cache first
        cache_key = f"analysis_result_{session_id}"
        cached_result = cache.get(cache_key)
        
        if cached_result:
            return cached_result

        collection = get_collection()
        result_doc = collection.find_one({"session_id": session_id})

        if not result_doc:
            raise HTTPException(status_code=404, detail="Results not found")

        # Extract analysis data
        analysis_data = result_doc.get("analysis", {})
        timestamp = result_doc.get("timestamp")

        result = AnalysisResult(
            session_id=result_doc["session_id"],
            total_score=analysis_data.get("total_score"),
            gender=analysis_data.get("gender"),
            category_id=analysis_data.get("category_id"),
            category_string=analysis_data.get("category_string"),
            counselling_message=analysis_data.get("counselling_message"),
            timestamp=timestamp
        )
        
        # Cache for 10 minutes
        cache.set(cache_key, result, ttl=600)

        return result

    except PyMongoError as e:
        raise HTTPException(status_code=500, detail=f"Database error: {str(e)}")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to retrieve results: {str(e)}")


if __name__ == "__main__":
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8000,
        reload=True
    )
