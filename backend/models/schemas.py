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

class QuestionnaireInput(BaseModel):
    responses: List[QuestionnaireResponse]
