import json
import os
from typing import List, Dict, Tuple

# Load questions data for mappings and question identification
# Using local copy in backend/data directory
QUESTIONS_FILE_PATH = os.path.join(os.path.dirname(__file__), '..', 'data', 'questions.json')

with open(QUESTIONS_FILE_PATH, 'r') as f:
    questions_data = json.load(f)

RESPONSE_MAPPING = questions_data.get("response_mapping", {})
STRESS_QUESTION_CLUSTERS = questions_data.get("stress_question_clusters", {})
DEMOGRAPHIC_FACTORS = questions_data.get("demographic_factors", {})

def categorize_stress(total_score: int, gender: int) -> Tuple[int, str, str]:
    """
    Categorizes stress level based on total score and gender.
    """
    if gender == 0:  # Male
        if 0 <= total_score <= 186:
            return 0, "Low to Very Low Stress", "Minimal concern"
        elif 186 < total_score <= 192:
            return 1, "Moderate Stress", "Needs targeted support"
        elif 192  < total_score <= 204:
            return 2, "High Stress", "Requires attention/counseling"
        elif 204 < total_score <= 448:
            return 3, "Very High Stress", "Needs professional help"
        else:
            return -1, "Unknown", f"Unknown total score {total_score} for Male"

    elif gender == 1:  # Female
        if 0 <= total_score <= 199:
            return 0, "Low to Very Low Stress", "Minimal concern"
        elif 199 < total_score <= 203:
            return 1, "Moderate Stress", "Needs targeted support"
        elif 203 < total_score <= 210:
            return 2, "High Stress", "Requires attention/counseling"
        elif 210 < total_score <= 448:
            return 3, "Very High Stress", "Needs professional help"
        else:
            return -1, "Unknown", f"Unknown total score {total_score} for Female"

    else:
        return -1, "Unknown", "Unknown Gender"

def extract_gender(responses: List[Dict]) -> int:
    """
    Extracts and encodes gender from questionnaire responses.
    0 for Male, 1 for Female (including 'Prefer not to say' and 'Non-binary').
    """
    gender_answer = None
    for res in responses:
        # Handle both dict and Pydantic model objects
        question_text = res.get("questionText") if isinstance(res, dict) else getattr(res, "questionText", None)
        # Also check for the actual question text in case it's prefixed
        if question_text and ("Gender" in question_text or question_text == "Gender"):
            answer = res.get("answer") if isinstance(res, dict) else getattr(res, "answer", None)
            gender_answer = str(answer).strip().lower() if answer else None
            print(f"Found gender response: {gender_answer}")
            break

    if gender_answer:
        if "male" in gender_answer:
            return 0
        elif any(female_term in gender_answer for female_term in ["female", "prefer not to say", "non-binary"]):
            return 1
    print(f"Unknown gender or not provided: {gender_answer}")
    return -1 # Unknown Gender or not provided

def calculate_total_score(responses: List[Dict]) -> int:
    """
    Calculates the total stress score from questionnaire responses.
    """
    total_score = 0
    stress_question_texts = set()

    # Collect all stress question texts from clusters
    for cluster_id, cluster_data in STRESS_QUESTION_CLUSTERS.items():
        questions = cluster_data.get("questions", []) if isinstance(cluster_data, dict) else getattr(cluster_data, "questions", [])
        for q_text in questions:
            stress_question_texts.add(q_text)

    # Debug: Print the first few stress question texts
    print(f"First 5 stress question texts: {list(stress_question_texts)[:5]}")

    for res in responses:
        # Handle both dict and Pydantic model objects
        question_text = res.get("questionText") if isinstance(res, dict) else getattr(res, "questionText", None)
        answer = res.get("answer") if isinstance(res, dict) else getattr(res, "answer", None)
        
        # Handle prefixed question texts from frontend ([Cluster Name] Question Text)
        clean_question_text = question_text
        if question_text and "] " in question_text:
            # Extract the actual question text after the cluster name
            clean_question_text = question_text.split("] ", 1)[1] if "] " in question_text else question_text
        
        # Also try to match with partial matching for more flexibility
        matched_question = None
        if clean_question_text in stress_question_texts:
            matched_question = clean_question_text
        else:
            # Try partial matching
            for stress_q in stress_question_texts:
                if stress_q in clean_question_text or clean_question_text in stress_q:
                    matched_question = stress_q
                    break
        
        # Debug: Print the first few responses
        if len(responses) < 10:  # Only print for small number of responses to avoid spam
            print(f"Response - Question: {question_text}, Clean: {clean_question_text}, Matched: {matched_question}, Answer: {answer}")

        if matched_question:
            # Convert answer to numerical score
            # Handle both string and numeric answers
            if isinstance(answer, (int, float)):
                # If answer is already a number, use it directly
                numerical_score = int(answer)
            elif isinstance(answer, str) and answer.isdigit():
                # If answer is a numeric string, convert to int
                numerical_score = int(answer)
            else:
                # Otherwise, look it up in the response mapping
                numerical_score = RESPONSE_MAPPING.get(str(answer), 0) # Default to 0 if not found
            print(f"Matched - Question: {matched_question}, Answer: {answer}, Score: {numerical_score}")
            total_score += numerical_score
        else:
            # Debug: Check if question text is close but not matching
            if "stress" in (clean_question_text or "").lower():
                print(f"Unmatched stress-related question: {clean_question_text}")
    
    print(f"Total calculated score: {total_score}")
    return total_score

def analyze_stress(responses: List[Dict]) -> Dict:
    """
    Orchestrates the stress analysis process.
    """
    print(f"Analyzing {len(responses)} responses")
    
    # Filter out entry questions for analysis
    analysis_responses = [res for res in responses if not res.get("questionText", "").endswith("background") and not res.get("questionText", "").endswith("experiences")]
    print(f"Found {len(analysis_responses)} responses for analysis")
    
    gender = extract_gender(analysis_responses)
    total_score = calculate_total_score(analysis_responses)
    
    print(f"Gender: {gender}, Total Score: {total_score}")

    category_id, category_string, counselling_message = categorize_stress(total_score, gender)
    
    print(f"Category ID: {category_id}, Category String: {category_string}")

    return {
        "total_score": total_score,
        "gender": gender,
        "category_id": category_id,
        "category_string": category_string,
        "counselling_message": counselling_message
    }
