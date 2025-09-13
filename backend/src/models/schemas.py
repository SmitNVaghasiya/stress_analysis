from pydantic import BaseModel, Field
from typing import List, Optional, Union

class QuestionnaireResponse(BaseModel):
    questionId: str
    questionText: str
    answer: Union[str, int, float] # Answer can be string (for select options), int (for age/marks), or number (for stress scale)

class AnalysisResult(BaseModel):
    session_id: str
    total_score: int
    gender: int # 0 for Male, 1 for Female
    category_id: int
    category_string: str
    counselling_message: str
    timestamp: str
    responses: Optional[List[QuestionnaireResponse]] = None  # Include responses for detailed display

class QuestionnaireInput(BaseModel):
    responses: List[QuestionnaireResponse]
    user_email: Optional[str] = None  # Track user by email
    is_new_attempt: Optional[bool] = True  # Whether this is a new attempt or update

class UserAttempt(BaseModel):
    """Schema for storing user attempt history"""
    attempt_id: str  # Same as session_id
    user_email: str
    timestamp: str
    analysis_result: AnalysisResult
    responses: List[QuestionnaireResponse]

# Admin-related models
class AdminLoginRequest(BaseModel):
    email: str
    password: str

class AdminCreateRequest(BaseModel):
    emails: List[str]
    permission_level: str

class AdminResponse(BaseModel):
    id: str
    email: str
    permission_level: str
    created_at: str
    last_login: Optional[str] = None