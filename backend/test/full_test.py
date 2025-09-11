# import json
# import os
# import sys
# from datetime import datetime
# import uuid

# # Add the parent directory to sys.path to allow importing 'backend' as a package
# sys.path.append(os.path.dirname(os.path.abspath(__file__)))
# sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

# from backend.services.stress_analyzer import analyze_stress
# from backend.models.schemas import QuestionnaireResponse

# def load_test_data():
#     """Load test data from a JSON file"""
#     # Sample test data covering different cases
#     test_data = [
#         # Male - Low stress
#         {
#             "name": "John Doe - Low Stress Male",
#             "responses": [
#                 {"questionId": "GENDER", "questionText": "Gender", "answer": "Male"},
#                 {"questionId": "Q1", "questionText": "Relations with some family member got strained", "answer": "Did not experience this"},
#                 {"questionId": "Q2", "questionText": "Family member interfered in personal matters", "answer": "Did not experience this"},
#                 {"questionId": "Q3", "questionText": "Family environment got tense", "answer": "Did not experience this"},
#                 # Add more questions with "Did not experience this" or "Experienced this, but no stress at all"
#                 {"questionId": "Q4", "questionText": "Parents favoured siblings", "answer": "Did not experience this"},
#                 {"questionId": "Q5", "questionText": "Parents did not trust me on certain occasions", "answer": "Did not experience this"},
#                 {"questionId": "Q6", "questionText": "Parents scolded or beat", "answer": "Did not experience this"},
#                 {"questionId": "Q7", "questionText": "My family was dishonoured", "answer": "Did not experience this"},
#                 {"questionId": "Q8", "questionText": "My father/mother got involved in an extra marital relationship", "answer": "Did not experience this"},
#                 {"questionId": "Q9", "questionText": "My parents are separated", "answer": "Did not experience this"},
#                 {"questionId": "Q10", "questionText": "I have to accept a step parent at this stage", "answer": "Did not experience this"},
#                 {"questionId": "Q11", "questionText": "Family environment interferes in studies", "answer": "Did not experience this"}
#             ]
#         },
#         # Female - Low stress
#         {
#             "name": "Jane Smith - Low Stress Female",
#             "responses": [
#                 {"questionId": "GENDER", "questionText": "Gender", "answer": "Female"},
#                 {"questionId": "Q1", "questionText": "Relations with some family member got strained", "answer": "Did not experience this"},
#                 {"questionId": "Q2", "questionText": "Family member interfered in personal matters", "answer": "Did not experience this"},
#                 {"questionId": "Q3", "questionText": "Family environment got tense", "answer": "Did not experience this"},
#                 # Add more questions with "Did not experience this" or "Experienced this, but no stress at all"
#                 {"questionId": "Q4", "questionText": "Parents favoured siblings", "answer": "Did not experience this"},
#                 {"questionId": "Q5", "questionText": "Parents did not trust me on certain occasions", "answer": "Did not experience this"},
#                 {"questionId": "Q6", "questionText": "Parents scolded or beat", "answer": "Did not experience this"},
#                 {"questionId": "Q7", "questionText": "My family was dishonoured", "answer": "Did not experience this"},
#                 {"questionId": "Q8", "questionText": "My father/mother got involved in an extra marital relationship", "answer": "Did not experience this"},
#                 {"questionId": "Q9", "questionText": "My parents are separated", "answer": "Did not experience this"},
#                 {"questionId": "Q10", "questionText": "I have to accept a step parent at this stage", "answer": "Did not experience this"},
#                 {"questionId": "Q11", "questionText": "Family environment interferes in studies", "answer": "Did not experience this"}
#             ]
#         },
#         # Male - High stress (closer to threshold)
#         {
#             "name": "Mike Johnson - High Stress Male",
#             "responses": [
#                 {"questionId": "GENDER", "questionText": "Gender", "answer": "Male"},
#                 {"questionId": "Q1", "questionText": "Relations with some family member got strained", "answer": "Too much stress"},
#                 {"questionId": "Q2", "questionText": "Family member interfered in personal matters", "answer": "Too much stress"},
#                 {"questionId": "Q3", "questionText": "Family environment got tense", "answer": "Too much stress"},
#                 {"questionId": "Q4", "questionText": "Parents favoured siblings", "answer": "Too much stress"},
#                 {"questionId": "Q5", "questionText": "Parents did not trust me on certain occasions", "answer": "Too much stress"},
#                 {"questionId": "Q6", "questionText": "Parents scolded or beat", "answer": "Too much stress"},
#                 {"questionId": "Q7", "questionText": "My family was dishonoured", "answer": "Too much stress"},
#                 {"questionId": "Q8", "questionText": "My father/mother got involved in an extra marital relationship", "answer": "Too much stress"},
#                 {"questionId": "Q9", "questionText": "My parents are separated", "answer": "Too much stress"},
#                 {"questionId": "Q10", "questionText": "I have to accept a step parent at this stage", "answer": "Too much stress"},
#                 {"questionId": "Q11", "questionText": "Family environment interferes in studies", "answer": "Too much stress"},
#                 {"questionId": "Q12", "questionText": "Theft of wealth and property", "answer": "Too much stress"},
#                 {"questionId": "Q13", "questionText": "Theft or loss of a personally valuable possession", "answer": "Too much stress"},
#                 {"questionId": "Q14", "questionText": "Major financial trouble arose", "answer": "Too much stress"},
#                 {"questionId": "Q15", "questionText": "Family income decreased heavily", "answer": "Too much stress"},
#                 {"questionId": "Q16", "questionText": "Serious differences arose with a friend or neighbour", "answer": "Too much stress"}
#             ]
#         },
#         # Female - High stress (closer to threshold)
#         {
#             "name": "Sarah Williams - High Stress Female",
#             "responses": [
#                 {"questionId": "GENDER", "questionText": "Gender", "answer": "Female"},
#                 {"questionId": "Q1", "questionText": "Relations with some family member got strained", "answer": "Too much stress"},
#                 {"questionId": "Q2", "questionText": "Family member interfered in personal matters", "answer": "Too much stress"},
#                 {"questionId": "Q3", "questionText": "Family environment got tense", "answer": "Too much stress"},
#                 {"questionId": "Q4", "questionText": "Parents favoured siblings", "answer": "Too much stress"},
#                 {"questionId": "Q5", "questionText": "Parents did not trust me on certain occasions", "answer": "Too much stress"},
#                 {"questionId": "Q6", "questionText": "Parents scolded or beat", "answer": "Too much stress"},
#                 {"questionId": "Q7", "questionText": "My family was dishonoured", "answer": "Too much stress"},
#                 {"questionId": "Q8", "questionText": "My father/mother got involved in an extra marital relationship", "answer": "Too much stress"},
#                 {"questionId": "Q9", "questionText": "My parents are separated", "answer": "Too much stress"},
#                 {"questionId": "Q10", "questionText": "I have to accept a step parent at this stage", "answer": "Too much stress"},
#                 {"questionId": "Q11", "questionText": "Family environment interferes in studies", "answer": "Too much stress"},
#                 {"questionId": "Q12", "questionText": "Theft of wealth and property", "answer": "Too much stress"},
#                 {"questionId": "Q13", "questionText": "Theft or loss of a personally valuable possession", "answer": "Too much stress"},
#                 {"questionId": "Q14", "questionText": "Major financial trouble arose", "answer": "Too much stress"},
#                 {"questionId": "Q15", "questionText": "Family income decreased heavily", "answer": "Too much stress"},
#                 {"questionId": "Q16", "questionText": "Serious differences arose with a friend or neighbour", "answer": "Too much stress"}
#             ]
#         },
#         # Male - Very High stress (should trigger highest category)
#         {
#             "name": "Robert Wilson - Very High Stress Male",
#             "responses": [
#                 {"questionId": "GENDER", "questionText": "Gender", "answer": "Male"},
#                 {"questionId": "Q1", "questionText": "Relations with some family member got strained", "answer": "Unbearable stress"},
#                 {"questionId": "Q2", "questionText": "Family member interfered in personal matters", "answer": "Unbearable stress"},
#                 {"questionId": "Q3", "questionText": "Family environment got tense", "answer": "Unbearable stress"},
#                 {"questionId": "Q4", "questionText": "Parents favoured siblings", "answer": "Unbearable stress"},
#                 {"questionId": "Q5", "questionText": "Parents did not trust me on certain occasions", "answer": "Unbearable stress"},
#                 {"questionId": "Q6", "questionText": "Parents scolded or beat", "answer": "Unbearable stress"},
#                 {"questionId": "Q7", "questionText": "My family was dishonoured", "answer": "Unbearable stress"},
#                 {"questionId": "Q8", "questionText": "My father/mother got involved in an extra marital relationship", "answer": "Unbearable stress"},
#                 {"questionId": "Q9", "questionText": "My parents are separated", "answer": "Unbearable stress"},
#                 {"questionId": "Q10", "questionText": "I have to accept a step parent at this stage", "answer": "Unbearable stress"},
#                 {"questionId": "Q11", "questionText": "Family environment interferes in studies", "answer": "Unbearable stress"},
#                 {"questionId": "Q12", "questionText": "Theft of wealth and property", "answer": "Unbearable stress"},
#                 {"questionId": "Q13", "questionText": "Theft or loss of a personally valuable possession", "answer": "Unbearable stress"},
#                 {"questionId": "Q14", "questionText": "Major financial trouble arose", "answer": "Unbearable stress"},
#                 {"questionId": "Q15", "questionText": "Family income decreased heavily", "answer": "Unbearable stress"},
#                 {"questionId": "Q16", "questionText": "Serious differences arose with a friend or neighbour", "answer": "Unbearable stress"},
#                 {"questionId": "Q17", "questionText": "Relations with an authority (hostel warden, teacher, etc) deteriorated", "answer": "Unbearable stress"},
#                 {"questionId": "Q18", "questionText": "Teacher scolded", "answer": "Unbearable stress"},
#                 {"questionId": "Q19", "questionText": "Disciplinary action was taken against me", "answer": "Unbearable stress"},
#                 {"questionId": "Q20", "questionText": "A family member was jailed", "answer": "Unbearable stress"}
#             ]
#         },
#         # Female - Very High stress (should trigger highest category)
#         {
#             "name": "Lisa Thompson - Very High Stress Female",
#             "responses": [
#                 {"questionId": "GENDER", "questionText": "Gender", "answer": "Female"},
#                 {"questionId": "Q1", "questionText": "Relations with some family member got strained", "answer": "Unbearable stress"},
#                 {"questionId": "Q2", "questionText": "Family member interfered in personal matters", "answer": "Unbearable stress"},
#                 {"questionId": "Q3", "questionText": "Family environment got tense", "answer": "Unbearable stress"},
#                 {"questionId": "Q4", "questionText": "Parents favoured siblings", "answer": "Unbearable stress"},
#                 {"questionId": "Q5", "questionText": "Parents did not trust me on certain occasions", "answer": "Unbearable stress"},
#                 {"questionId": "Q6", "questionText": "Parents scolded or beat", "answer": "Unbearable stress"},
#                 {"questionId": "Q7", "questionText": "My family was dishonoured", "answer": "Unbearable stress"},
#                 {"questionId": "Q8", "questionText": "My father/mother got involved in an extra marital relationship", "answer": "Unbearable stress"},
#                 {"questionId": "Q9", "questionText": "My parents are separated", "answer": "Unbearable stress"},
#                 {"questionId": "Q10", "questionText": "I have to accept a step parent at this stage", "answer": "Unbearable stress"},
#                 {"questionId": "Q11", "questionText": "Family environment interferes in studies", "answer": "Unbearable stress"},
#                 {"questionId": "Q12", "questionText": "Theft of wealth and property", "answer": "Unbearable stress"},
#                 {"questionId": "Q13", "questionText": "Theft or loss of a personally valuable possession", "answer": "Unbearable stress"},
#                 {"questionId": "Q14", "questionText": "Major financial trouble arose", "answer": "Unbearable stress"},
#                 {"questionId": "Q15", "questionText": "Family income decreased heavily", "answer": "Unbearable stress"},
#                 {"questionId": "Q16", "questionText": "Serious differences arose with a friend or neighbour", "answer": "Unbearable stress"},
#                 {"questionId": "Q17", "questionText": "Relations with an authority (hostel warden, teacher, etc) deteriorated", "answer": "Unbearable stress"},
#                 {"questionId": "Q18", "questionText": "Teacher scolded", "answer": "Unbearable stress"},
#                 {"questionId": "Q19", "questionText": "Disciplinary action was taken against me", "answer": "Unbearable stress"},
#                 {"questionId": "Q20", "questionText": "A family member was jailed", "answer": "Unbearable stress"}
#             ]
#         },
#         # Male - Moderate stress
#         {
#             "name": "David Brown - Moderate Stress Male",
#             "responses": [
#                 {"questionId": "GENDER", "questionText": "Gender", "answer": "Male"},
#                 {"questionId": "Q1", "questionText": "Relations with some family member got strained", "answer": "Average stress"},
#                 {"questionId": "Q2", "questionText": "Family member interfered in personal matters", "answer": "Average stress"},
#                 {"questionId": "Q3", "questionText": "Family environment got tense", "answer": "Average stress"},
#                 {"questionId": "Q4", "questionText": "Parents favoured siblings", "answer": "Some what stress"},
#                 {"questionId": "Q5", "questionText": "Parents did not trust me on certain occasions", "answer": "Some what stress"},
#                 {"questionId": "Q6", "questionText": "Parents scolded or beat", "answer": "Some what stress"},
#                 {"questionId": "Q7", "questionText": "My family was dishonoured", "answer": "Very little stress"},
#                 {"questionId": "Q8", "questionText": "My father/mother got involved in an extra marital relationship", "answer": "Very little stress"},
#                 {"questionId": "Q9", "questionText": "My parents are separated", "answer": "Very little stress"},
#                 {"questionId": "Q10", "questionText": "I have to accept a step parent at this stage", "answer": "Experienced this, but no stress at all"},
#                 {"questionId": "Q11", "questionText": "Family environment interferes in studies", "answer": "Experienced this, but no stress at all"}
#             ]
#         },
#         # Female - Moderate stress
#         {
#             "name": "Emily Davis - Moderate Stress Female",
#             "responses": [
#                 {"questionId": "GENDER", "questionText": "Gender", "answer": "Female"},
#                 {"questionId": "Q1", "questionText": "Relations with some family member got strained", "answer": "Average stress"},
#                 {"questionId": "Q2", "questionText": "Family member interfered in personal matters", "answer": "Average stress"},
#                 {"questionId": "Q3", "questionText": "Family environment got tense", "answer": "Average stress"},
#                 {"questionId": "Q4", "questionText": "Parents favoured siblings", "answer": "Some what stress"},
#                 {"questionId": "Q5", "questionText": "Parents did not trust me on certain occasions", "answer": "Some what stress"},
#                 {"questionId": "Q6", "questionText": "Parents scolded or beat", "answer": "Some what stress"},
#                 {"questionId": "Q7", "questionText": "My family was dishonoured", "answer": "Very little stress"},
#                 {"questionId": "Q8", "questionText": "My father/mother got involved in an extra marital relationship", "answer": "Very little stress"},
#                 {"questionId": "Q9", "questionText": "My parents are separated", "answer": "Very little stress"},
#                 {"questionId": "Q10", "questionText": "I have to accept a step parent at this stage", "answer": "Experienced this, but no stress at all"},
#                 {"questionId": "Q11", "questionText": "Family environment interferes in studies", "answer": "Experienced this, but no stress at all"}
#             ]
#         }
#     ]
#     return test_data

# def run_tests():
#     """Run all tests and generate outputs"""
#     print("Running stress analysis tests...")
#     print("=" * 50)
    
#     test_data = load_test_data()
#     results = []
    
#     for i, test_case in enumerate(test_data, 1):
#         print(f"\nTest Case {i}: {test_case['name']}")
#         print("-" * 30)
        
#         # Convert responses to the format expected by analyze_stress
#         responses = test_case['responses']
        
#         # Run analysis
#         try:
#             analysis_result = analyze_stress(responses)
            
#             # Display results
#             print(f"Total Score: {analysis_result['total_score']}")
#             print(f"Gender: {analysis_result['gender']}")
#             print(f"Category ID: {analysis_result['category_id']}")
#             print(f"Category String: {analysis_result['category_string']}")
#             print(f"Counselling Message: {analysis_result['counselling_message']}")
            
#             # Store result
#             result = {
#                 "test_case": test_case['name'],
#                 "responses": responses,
#                 "analysis": analysis_result
#             }
#             results.append(result)
            
#         except Exception as e:
#             print(f"Error in analysis: {str(e)}")
#             result = {
#                 "test_case": test_case['name'],
#                 "responses": responses,
#                 "error": str(e)
#             }
#             results.append(result)
    
#     # Save results to a JSON file
#     output_file = "test_results.json"
#     with open(output_file, 'w') as f:
#         json.dump(results, f, indent=2)
    
#     print(f"\nTest results saved to {output_file}")
    
#     # Generate summary
#     print("\n" + "=" * 50)
#     print("SUMMARY")
#     print("=" * 50)
    
#     male_count = 0
#     female_count = 0
#     male_scores = []
#     female_scores = []
#     stress_categories = {}
    
#     for result in results:
#         if 'analysis' in result:
#             analysis = result['analysis']
#             gender = analysis['gender']
#             score = analysis['total_score']
#             category = analysis['category_string']
            
#             if gender == 0:  # Male
#                 male_count += 1
#                 male_scores.append(score)
#             elif gender == 1:  # Female
#                 female_count += 1
#                 female_scores.append(score)
                
#             if category in stress_categories:
#                 stress_categories[category] += 1
#             else:
#                 stress_categories[category] = 1
    
#     print(f"Total Test Cases: {len(results)}")
#     print(f"Male Participants: {male_count}")
#     print(f"Female Participants: {female_count}")
    
#     if male_scores:
#         print(f"Male Score Range: {min(male_scores)} - {max(male_scores)}")
#         print(f"Male Average Score: {sum(male_scores)/len(male_scores):.2f}")
    
#     if female_scores:
#         print(f"Female Score Range: {min(female_scores)} - {max(female_scores)}")
#         print(f"Female Average Score: {sum(female_scores)/len(female_scores):.2f}")
    
#     print("\nStress Category Distribution:")
#     for category, count in stress_categories.items():
#         print(f"  {category}: {count}")

# if __name__ == "__main__":
#     run_tests()