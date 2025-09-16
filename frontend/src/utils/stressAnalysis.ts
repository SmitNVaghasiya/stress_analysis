interface QuestionResponse {
  questionId: string;
  questionText: string;
  answer: number;
}

interface StressAnalysis {
  stressLevel: 'Low' | 'Medium' | 'High';
  counselingType: string;
  urgency: 'Immediate' | 'Soon' | 'Can Wait';
  advice: string;
  mlConfidence: number;
}

// Mock ML model - in production, this would call your actual ML service
export const runMLStressAnalysis = (responses: QuestionResponse[]): { stressLevel: string; confidence: number } => {
  const totalScore = responses.reduce((sum, response) => sum + response.answer, 0);
  const avgScore = totalScore / responses.length;
  
  // Simple rule-based classification for prototype
  let stressLevel: string;
  let confidence: number;
  
  if (avgScore <= 2.5) {
    stressLevel = 'Low';
    confidence = 85 + Math.random() * 10; // 85-95%
  } else if (avgScore <= 4.5) {
    stressLevel = 'Medium';
    confidence = 75 + Math.random() * 15; // 75-90%
  } else {
    stressLevel = 'High';
    confidence = 80 + Math.random() * 15; // 80-95%
  }
  
  return { stressLevel, confidence: Math.round(confidence) };
};

// Mock LLM analysis - in production, this would call your LLM service
export const runLLMAnalysis = async (
  responses: QuestionResponse[], 
  mlResult: { stressLevel: string; confidence: number }
): Promise<StressAnalysis> => {
  // Analyze response patterns
  const highStressAreas = responses.filter(r => r.answer >= 5);
  const academicStress = responses.filter(r => 
    r.questionId.startsWith('C2_') || r.questionId.startsWith('C5_')
  ).reduce((sum, r) => sum + r.answer, 0);
  
  const familyStress = responses.filter(r => 
    r.questionId.startsWith('C1_') || r.questionId.startsWith('C3_')
  ).reduce((sum, r) => sum + r.answer, 0);
  
  const healthStress = responses.filter(r => 
    r.questionId.startsWith('C4_')
  ).reduce((sum, r) => sum + r.answer, 0);
  
  const socialStress = responses.filter(r => 
    r.questionId.startsWith('C7_') || r.questionId.startsWith('C9_')
  ).reduce((sum, r) => sum + r.answer, 0);

  // Determine counseling type based on highest stress area
  let counselingType = 'General Coping';
  if (academicStress > familyStress && academicStress > healthStress && academicStress > socialStress) {
    counselingType = 'Academic Support';
  } else if (familyStress > academicStress && familyStress > healthStress) {
    counselingType = 'Family & Relationship';
  } else if (healthStress > academicStress && healthStress > familyStress) {
    counselingType = 'Health & Wellness';
  } else if (socialStress > academicStress) {
    counselingType = 'Social & Relationship';
  }

  // Determine urgency
  let urgency: 'Immediate' | 'Soon' | 'Can Wait' = 'Can Wait';
  const criticalResponses = responses.filter(r => r.answer >= 6);
  const traumaticResponses = responses.filter(r => 
    r.questionId === 'C8_Q1' || r.questionId === 'C9_Q1' || 
    r.questionId === 'C3_Q1' || r.questionId === 'C4_Q2'
  ).filter(r => r.answer >= 5);

  if (criticalResponses.length >= 3 || traumaticResponses.length >= 1) {
    urgency = 'Immediate';
  } else if (mlResult.stressLevel === 'High' || highStressAreas.length >= 5) {
    urgency = 'Soon';
  }

  // Generate personalized advice
  const advice = generatePersonalizedAdvice(responses, mlResult.stressLevel, counselingType, highStressAreas);

  return {
    stressLevel: mlResult.stressLevel as 'Low' | 'Medium' | 'High',
    counselingType,
    urgency,
    advice,
    mlConfidence: mlResult.confidence
  };
};

const generatePersonalizedAdvice = (
  responses: QuestionResponse[], 
  stressLevel: string, 
  counselingType: string, 
  highStressAreas: QuestionResponse[]
): string => {
  let baseAdvice = '';
  
  // Base advice by stress level
  switch (stressLevel) {
    case 'Low':
      baseAdvice = 'Your stress levels appear manageable. Continue maintaining healthy habits and stay aware of potential stressors. ';
      break;
    case 'Medium':
      baseAdvice = 'You\'re experiencing moderate stress levels that deserve attention. Consider implementing stress management techniques and seeking support when needed. ';
      break;
    case 'High':
      baseAdvice = 'Your stress levels are concerning and may be impacting your daily life. It\'s important to seek professional support and implement immediate stress reduction strategies. ';
      break;
  }

  // Specific advice based on counseling type
  let specificAdvice = '';
  switch (counselingType) {
    case 'Academic Support':
      specificAdvice = 'Focus on academic stress management: create a structured study schedule, seek academic mentoring, improve time management skills, and consider talking to counselors about study-related anxiety.';
      break;
    case 'Family & Relationship':
      specificAdvice = 'Consider family or relationship counseling, practice communication skills, set healthy boundaries, and seek support from trusted friends or family members.';
      break;
    case 'Health & Wellness':
      specificAdvice = 'Prioritize physical and mental health: maintain regular exercise, ensure adequate sleep, practice mindfulness or meditation, and consider consulting healthcare professionals.';
      break;
    case 'Social & Relationship':
      specificAdvice = 'Work on building healthy social connections, practice self-compassion, consider joining support groups, and focus on developing emotional regulation skills.';
      break;
    default:
      specificAdvice = 'Practice general stress management techniques: deep breathing, regular exercise, adequate sleep, healthy eating, and maintaining social connections.';
  }

  // Add urgent advice if needed
  let urgentAdvice = '';
  if (highStressAreas.length >= 3) {
    urgentAdvice = ' Given the number of high-stress areas in your life, consider reaching out to a mental health professional for comprehensive support.';
  }

  return baseAdvice + specificAdvice + urgentAdvice;
};

// Export data as CSV
export const exportToCSV = (responses: QuestionResponse[], analysis: StressAnalysis): string => {
  const timestamp = new Date().toISOString();
  
  let csv = 'Stress Analysis Report\n';
  csv += `Generated on: ${timestamp}\n\n`;
  csv += `Overall Results:\n`;
  csv += `Stress Level,${analysis.stressLevel}\n`;
  csv += `Counseling Type,${analysis.counselingType}\n`;
  csv += `Urgency,${analysis.urgency}\n`;
  csv += `ML Confidence,${analysis.mlConfidence}%\n\n`;
  csv += `Question ID,Question,Response Value,Response Label\n`;
  
  const scaleLabels = [
    'Did not experience this',
    'Experienced this, but no stress at all',
    'Very little stress',
    'Somewhat stress',
    'Average stress',
    'Much stress',
    'Too much stress',
    'Unbearable stress'
  ];
  
  responses.forEach(response => {
    csv += `${response.questionId},"${response.questionText}",${response.answer},"${scaleLabels[response.answer]}"\n`;
  });
  
  csv += `\nPersonalized Advice:\n`;
  csv += `"${analysis.advice}"\n`;
  
  return csv;
};

// Download CSV file
export const downloadCSV = (responses: QuestionResponse[], analysis: StressAnalysis) => {
  const csv = exportToCSV(responses, analysis);
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `stress_analysis_${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.URL.revokeObjectURL(url);
};

// Generate PDF report (simplified - in production, use a proper PDF library)
export const downloadPDF = (responses: QuestionResponse[], analysis: StressAnalysis) => {
  const content = exportToCSV(responses, analysis);
  const blob = new Blob([content], { type: 'text/plain' });
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `stress_analysis_report_${new Date().toISOString().slice(0, 10)}.txt`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.URL.revokeObjectURL(url);
};