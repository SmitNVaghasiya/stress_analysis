const API_BASE_URL = 'http://localhost:8000';

export interface QuestionResponse {
  questionId: string;
  questionText: string;
  answer: number | string;
}

export interface QuestionnaireRequest {
  responses: QuestionResponse[];
}

export interface AnalysisResult {
  session_id: string;
  total_score: number;
  gender: number;
  category_id: number;
  category_string: string;
  counselling_message: string;
  timestamp: string;
}

class APIError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = 'APIError';
  }
}

async function makeRequest<T>(
  endpoint: string, 
  options: RequestInit = {}
): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;
  
  const config: RequestInit = {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  };

  try {
    const response = await fetch(url, config);
    
    if (!response.ok) {
      const errorText = await response.text();
      throw new APIError(response.status, errorText);
    }

    // Handle empty responses
    if (response.status === 204 || response.headers.get('content-length') === '0') {
      return {} as T;
    }

    return await response.json();
  } catch (error) {
    if (error instanceof APIError) {
      throw error;
    }
    throw new APIError(0, `Network error: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

// Submit questionnaire and get session ID
export async function submitQuestionnaire(responses: QuestionResponse[]): Promise<AnalysisResult> {
  const request: QuestionnaireRequest = { responses };
  
  return makeRequest<AnalysisResult>('/api/submit-questionnaire', {
    method: 'POST',
    body: JSON.stringify(request),
  });
}

// Get analysis results by session ID
export async function getAnalysisResults(sessionId: string): Promise<AnalysisResult> {
  return makeRequest<AnalysisResult>(`/api/results/${sessionId}`);
}

// Export results in specified format
export async function exportResults(sessionId: string, format: 'csv' | 'pdf'): Promise<Blob> {
  const url = `${API_BASE_URL}/api/export/${format}?session_id=${sessionId}`;
  
  const response = await fetch(url, {
    method: 'POST',
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new APIError(response.status, errorText);
  }

  return response.blob();
}

// Health check
export async function healthCheck(): Promise<{ status: string; timestamp: string }> {
  return makeRequest<{ status: string; timestamp: string }>('/health');
}

// Get questions data
export async function getQuestions(): Promise<any> {
  return makeRequest<any>('/api/questions');
}



// Download file helper
export function downloadFile(blob: Blob, filename: string): void {
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.URL.revokeObjectURL(url);
}
