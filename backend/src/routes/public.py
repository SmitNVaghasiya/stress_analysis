from fastapi import APIRouter, HTTPException, Query
from fastapi.responses import FileResponse
from pymongo.errors import PyMongoError
from datetime import datetime

# Local imports using relative paths
from src.database.mongodb import get_collection
from src.models.schemas import QuestionnaireInput, AnalysisResult
from src.services.stress_analyzer import analyze_stress
from src.services.export_service import ExportService
from src.utils.common import generate_session_id, get_current_timestamp, format_analysis_result
from src.utils.logging import log_info, log_error, log_exception

router = APIRouter()

@router.get("/")
async def root():
    return {"message": "Stress Analysis API v2.0 is running! - Updated for JSON format"}

@router.get("/health")
async def health_check():
    return {"status": "healthy", "timestamp": datetime.now().isoformat(), "version": "2.0.0"}

@router.post("/api/submit-questionnaire")  # Removed response_model to allow additional fields
async def submit_questionnaire(
    questionnaire_input: QuestionnaireInput
):
    try:
        session_id = generate_session_id()
        timestamp = get_current_timestamp()
        
        log_info(f"Processing questionnaire submission for session {session_id}")
        log_info(f"User email provided: {questionnaire_input.user_email}")
        log_info(f"Number of responses: {len(questionnaire_input.responses)}")

        # Analyze stress using the new logic
        # Convert Pydantic models to dictionaries for the analyzer
        responses_dicts = [res.dict() for res in questionnaire_input.responses]
        analysis_data = analyze_stress(responses_dicts)
        
        log_info(f"Stress analysis completed for session {session_id}, total score: {analysis_data['total_score']}")

        # Prepare data for MongoDB
        result_to_save = {
            "session_id": session_id,
            "timestamp": timestamp,
            "responses": [res.dict() for res in questionnaire_input.responses], # Store raw responses
            "analysis": analysis_data # Store analysis results
        }
        
        # Add user_email if provided
        if questionnaire_input.user_email:
            result_to_save["user_email"] = questionnaire_input.user_email
            log_info(f"User email saved: {questionnaire_input.user_email}")
        else:
            log_info("No user email provided in request")

        collection = get_collection()
        collection.insert_one(result_to_save)
        
        log_info(f"Results saved to database for session {session_id}")

        # Return the analysis result in the expected format
        result = AnalysisResult(
            session_id=session_id,
            total_score=analysis_data["total_score"],
            gender=analysis_data["gender"],
            category_id=analysis_data["category_id"],
            category_string=analysis_data["category_string"],
            counselling_message=analysis_data["counselling_message"],
            timestamp=timestamp,
            responses=questionnaire_input.responses  # Include responses for detailed display
        )
        
        return result

    except PyMongoError as e:
        log_exception(f"Database error during questionnaire submission: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Database error: {str(e)}")
    except Exception as e:
        log_exception(f"Error processing questionnaire: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error processing questionnaire: {str(e)}")


@router.get("/api/results/{session_id}")  # Removed response_model to allow additional fields
async def get_analysis_results(session_id: str):
    try:
        log_info(f"Retrieving analysis results for session {session_id}")
        
        collection = get_collection()
        result_doc = collection.find_one({"session_id": session_id})

        if not result_doc:
            log_warning(f"Results not found for session {session_id}")
            raise HTTPException(status_code=404, detail="Results not found")

        # Format analysis data using common utility
        formatted_result = format_analysis_result(result_doc)
        
        log_info(f"Successfully retrieved results for session {session_id}")
        # Return AnalysisResult with responses included
        return AnalysisResult(**formatted_result)

    except PyMongoError as e:
        log_exception(f"Database error retrieving results for session {session_id}: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Database error: {str(e)}")
    except Exception as e:
        log_exception(f"Failed to retrieve results for session {session_id}: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to retrieve results: {str(e)}")

@router.post("/api/export/{format}")
async def export_results(
    format: str,
    session_id: str = Query(..., description="Session ID for export"),
):
    try:
        log_info(f"Exporting results for session {session_id} in {format} format")
        
        if format not in ["csv", "pdf"]:
            log_warning(f"Invalid export format requested: {format}")
            raise HTTPException(status_code=400, detail="Invalid format. Use 'csv' or 'pdf'")

        collection = get_collection()
        result_doc = collection.find_one({"session_id": session_id})

        if not result_doc:
            log_warning(f"Results not found for export, session {session_id}")
            raise HTTPException(status_code=404, detail="Results not found")

        # Convert ObjectId to string for JSON serialization if needed later
        result_doc["_id"] = str(result_doc["_id"])

        export_service = ExportService()

        if format == "csv":
            file_path = await export_service.export_to_csv(result_doc, session_id)
        else:
            file_path = await export_service.export_to_pdf(result_doc, session_id)
            
        log_info(f"Export completed for session {session_id}, file: {file_path}")

        return FileResponse(
            path=file_path,
            filename=f"stress_analysis_{session_id}.{format}",
            media_type="application/octet-stream"
        )

    except PyMongoError as e:
        log_exception(f"Database error during export for session {session_id}: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Database error during export: {str(e)}")
    except Exception as e:
        log_exception(f"Export failed for session {session_id}: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Export failed: {str(e)}")