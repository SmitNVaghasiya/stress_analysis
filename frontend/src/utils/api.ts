const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8020';

export interface QuestionResponse {
  questionId: string;
  questionText: string;
  answer: number | string;
}

export interface QuestionnaireRequest {
  responses: QuestionResponse[];
  user_email?: string;
  is_new_attempt?: boolean;
}

export interface AnalysisResult {
  session_id: string;
  total_score: number;
  gender: number;
  category_id: number;
  category_string: string;
  counselling_message: string;
  timestamp: string;
  responses?: QuestionResponse[]; // Include responses for detailed display (optional for backward compatibility)
}

export interface DashboardResponse {
  session_id: string;
  user_email?: string;
  timestamp: string;
  total_score: number;
  gender: number;
  category_id: number;
  category_string: string;
  counselling_message: string;
  response_count: number;
}

export interface DashboardStatistics {
  total_responses: number;
  category_statistics: Array<{_id: string; count: number; avg_score: number}>;
  gender_statistics: Array<{_id: number; count: number; avg_score: number}>;
  recent_responses: number;
  responses_with_email: number;
  unique_users: number;
}

export interface UserHistory {
  user_email: string;
  history: Array<{
    session_id: string;
    timestamp: string;
    total_score: number;
    category_string: string;
    response_count: number;
  }>;
  total_attempts: number;
}

export interface DashboardData {
  responses: DashboardResponse[];
  total_count: number;
  page: number;
  limit: number;
  total_pages: number;
}

export interface AdminLoginRequest {
  email: string;
  password: string;
}

export interface AdminCreateRequest {
  emails: string[];
  permission_level: 'read-only' | 'full-access';
}

export interface PasswordResetRequest {
  email: string;
}

export interface PasswordResetConfirm {
  email: string;
  new_password: string;
}

export interface PasswordChangeRequest {
  current_password: string;
  new_password: string;
}

export interface AdminResponse {
  id: string;
  email: string;
  permission_level: 'read-only' | 'full-access';
  created_at: string;
  last_login: string | null;
  password?: string; // Plain text password returned only during creation
}

export interface AdminLoginResponse {
  message: string;
  admin: {
    id: string;
    email: string;
    permission_level: 'read-only' | 'full-access';
  };
  password_reset_required?: boolean;
}

export interface AdminCreateResponse {
  message: string;
  admins: AdminResponse[];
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
  
  // Get auth token from localStorage if available
  const adminData = localStorage.getItem('admin');
  const authToken = adminData ? JSON.parse(adminData).access_token : null;
  
  const config: RequestInit = {
    headers: {
      'Content-Type': 'application/json',
      ...(authToken && { 'Authorization': `Bearer ${authToken}` }),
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

// Admin functions
export async function adminLogin(request: AdminLoginRequest): Promise<AdminLoginResponse> {
  return makeRequest<AdminLoginResponse>('/api/admin/login', {
    method: 'POST',
    body: JSON.stringify(request),
  });
}

export async function createAdmins(request: AdminCreateRequest): Promise<AdminCreateResponse> {
  return makeRequest<AdminCreateResponse>('/api/admin/create', {
    method: 'POST',
    body: JSON.stringify(request),
  });
}

export async function listAdmins(): Promise<{admins: Array<{
  id: string;
  email: string;
  permission_level: 'read-only' | 'full-access';
  created_at: string;
  last_login: string | null;
}>}> {
  return makeRequest('/api/admin/list');
}

export async function requestPasswordReset(request: PasswordResetRequest): Promise<{message: string}> {
  return makeRequest<{message: string}>('/api/admin/reset-password-request', {
    method: 'POST',
    body: JSON.stringify(request),
  });
}

export async function confirmPasswordReset(request: PasswordResetConfirm): Promise<{message: string}> {
  return makeRequest<{message: string}>('/api/admin/reset-password-confirm', {
    method: 'POST',
    body: JSON.stringify(request),
  });
}

export async function changePassword(request: PasswordChangeRequest): Promise<{message: string}> {
  return makeRequest<{message: string}>('/api/admin/change-password', {
    method: 'POST',
    body: JSON.stringify(request),
  });
}

// Submit questionnaire and get session ID
export async function submitQuestionnaire(responses: QuestionResponse[], userEmail?: string): Promise<AnalysisResult> {
  const request: QuestionnaireRequest = { 
    responses,
    user_email: userEmail,
    is_new_attempt: true
  };
  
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

interface QuestionCluster {
  cluster_name: string;
  entry_question: string;
  description: string;
  questions: string[];
  note?: string;
}

interface QuestionsData {
  stress_question_clusters: Record<string, QuestionCluster>;
  response_mapping: Record<string, string>;
  stress_levels: Record<string, string>;
  demographic_factors: Record<string, string[]>;
}

// Get questions data
export async function getQuestions(): Promise<QuestionsData> {
  return makeRequest<QuestionsData>('/api/questions');
}

// Get all responses for dashboard
export async function getDashboardResponses(
  page: number = 1,
  limit: number = 20,
  search: string = '',
  sortBy: string = 'timestamp',
  sortOrder: string = 'desc'
): Promise<DashboardData> {
  const params = new URLSearchParams({
    page: page.toString(),
    limit: limit.toString(),
    ...(search && { search }),
    sort_by: sortBy,
    sort_order: sortOrder
  });
  
  return makeRequest<DashboardData>(`/api/dashboard/responses?${params.toString()}`);
}

export interface ResponseDetails {
  session_id: string;
  user_email?: string;
  timestamp: string;
  total_score: number;
  gender: number;
  category_id: number;
  category_string: string;
  counselling_message: string;
  responses: QuestionResponse[];
}

// Get detailed response information
export async function getResponseDetails(sessionId: string): Promise<ResponseDetails> {
  return makeRequest<ResponseDetails>(`/api/dashboard/responses/${sessionId}`);
}

// Get dashboard statistics
export async function getDashboardStatistics(): Promise<DashboardStatistics> {
  return makeRequest<DashboardStatistics>('/api/dashboard/statistics');
}

// Get user history
export async function getUserHistory(userEmail: string): Promise<UserHistory> {
  return makeRequest<UserHistory>(`/api/dashboard/user-history/${encodeURIComponent(userEmail)}`);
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