import React, { useState, useEffect, useCallback } from 'react';
import StressQuestionnaire from '@/components/StressQuestionnaire';
import StressResults from '@/components/StressResults';
import { 
  submitQuestionnaire, 
  getAnalysisResults, 
  exportResults, 
  downloadFile,
  healthCheck,
  type QuestionResponse,
  type AnalysisResult // Changed from StressAnalysis
} from '@/utils/api';
import { useToast } from '@/hooks/use-toast';
import { Link, useParams, useNavigate } from 'react-router-dom';

const Index = () => {
  const { sessionId: urlSessionId } = useParams<{ sessionId?: string }>();
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState<'questionnaire' | 'loading' | 'results'>('questionnaire');
  const [responses, setResponses] = useState<QuestionResponse[]>([]);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [sessionId, setSessionId] = useState<string | null>(urlSessionId || null);
  const [isBackendConnected, setIsBackendConnected] = useState<boolean | null>(null);
  const { toast } = useToast();

  const checkBackendConnection = useCallback(async () => {
    try {
      await healthCheck();
      setIsBackendConnected(true);
    } catch (error) {
      console.error('Backend connection failed:', error);
      setIsBackendConnected(false);
      toast({
        title: "Backend Connection Failed",
        description: "Unable to connect to the stress analysis server. Please check if the backend is running.",
        variant: "destructive",
      });
    }
  }, [setIsBackendConnected, toast]);

  const fetchExistingResults = useCallback(async (id: string) => {
    try {
      setCurrentStep('loading');
      const result = await getAnalysisResults(id);
      setAnalysis(result);
      setSessionId(id);
      setCurrentStep('results');
    } catch (error) {
      console.error('Error fetching results:', error);
      toast({
        title: "Error Loading Results",
        description: "Unable to load your results. Please try again or retake the assessment.",
        variant: "destructive",
      });
      setCurrentStep('questionnaire');
    }
  }, [setCurrentStep, toast]);

  // Check backend connection on component mount
  useEffect(() => {
    checkBackendConnection();
  }, [checkBackendConnection]);

  // Fetch existing results if sessionId is in URL
  useEffect(() => {
    if (urlSessionId) {
      fetchExistingResults(urlSessionId);
    }
  }, [urlSessionId, fetchExistingResults]);

  const handleQuestionnaireComplete = async (questionnaireResponses: QuestionResponse[]) => {
    if (!isBackendConnected) {
      toast({
        title: "Backend Not Available",
        description: "Please ensure the backend server is running before submitting the questionnaire.",
        variant: "destructive",
      });
      return;
    }

    // Extract email from responses if available
    const emailResponse = questionnaireResponses.find(response => 
      response.questionId === 'D2' || response.questionText === 'Email Address'
    );
    
    // More flexible email validation
    let userEmail: string | undefined = undefined;
    if (emailResponse && typeof emailResponse.answer === 'string') {
      const email = emailResponse.answer.trim();
      // Basic email validation
      if (email && email.includes('@') && email.includes('.')) {
        userEmail = email;
      }
    }
    
    console.log('Questionnaire responses:', questionnaireResponses);
    console.log('Email response found:', emailResponse);
    console.log('Extracted user email:', userEmail);

    setCurrentStep('loading');
    setResponses(questionnaireResponses);
    
    try {
      // Submit questionnaire to backend with user email
      const analysisResult = await submitQuestionnaire(questionnaireResponses, userEmail);
      setSessionId(analysisResult.session_id);
      
      setAnalysis(analysisResult);
      setCurrentStep('results');
      
      // Navigate to results page with session ID
      navigate(`/results/${analysisResult.session_id}`);
      
      toast({
        title: "Analysis Complete",
        description: "Your stress assessment has been successfully analyzed.",
      });
      
    } catch (error) {
      console.error('Analysis failed:', error);
      
      let errorMessage = "There was an error processing your assessment. Please try again.";
      if (error instanceof Error) {
        if (error.message.includes('Network error')) {
          errorMessage = "Unable to connect to the server. Please check your internet connection.";
        } else if (error.message.includes('500')) {
          errorMessage = "Server error occurred. Please try again later.";
        } else if (error.message.includes('404')) {
          errorMessage = "Analysis results not found. Please try submitting again.";
        }
      }
      
      toast({
        title: "Analysis Failed",
        description: errorMessage,
        variant: "destructive",
      });
      
      setCurrentStep('questionnaire');
    }
  };

  const handleStartOver = () => {
    setCurrentStep('questionnaire');
    setResponses([]);
    setAnalysis(null);
    setSessionId(null);
    navigate('/form');
  };

  const handleDownloadCSV = async () => {
    if (!sessionId) {
      toast({
        title: "Download Failed",
        description: "Session ID not found. Please try again.",
        variant: "destructive",
      });
      return;
    }

    try {
      const blob = await exportResults(sessionId, 'csv');
      downloadFile(blob, `stress_analysis_${sessionId}.csv`);
      
      toast({
        title: "Download Started",
        description: "Your CSV report is being downloaded.",
      });
    } catch (error) {
      console.error('CSV export failed:', error);
      toast({
        title: "Download Failed",
        description: "Failed to download CSV report. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleDownloadPDF = async () => {
    if (!sessionId) {
      toast({
        title: "Download Failed",
        description: "Session ID not found. Please try again.",
        variant: "destructive",
      });
      return;
    }

    try {
      const blob = await exportResults(sessionId, 'pdf');
      downloadFile(blob, `stress_analysis_${sessionId}.pdf`);
      
      toast({
        title: "Download Started", 
        description: "Your PDF report is being downloaded.",
      });
    } catch (error) {
      console.error('PDF export failed:', error);
      toast({
        title: "Download Failed",
        description: "Failed to download PDF report. Please try again.",
        variant: "destructive",
      });
    }
  };

  // Show backend connection status
  if (isBackendConnected === false) {
    return (
      <div className="stress-analysis-container min-h-screen flex items-center justify-center">
        <div className="text-center max-w-md mx-auto p-6">
          <div className="text-red-500 text-6xl mb-4">⚠️</div>
          <h1 className="text-2xl font-bold text-foreground mb-4">Backend Server Unavailable</h1>
          <p className="text-muted-foreground mb-6">
            The stress analysis server is not running. Please start the backend server first.
          </p>
          <div className="bg-muted/50 p-4 rounded-lg text-left">
            <h3 className="font-semibold mb-2">To start the backend:</h3>
            <ol className="list-decimal list-inside space-y-1 text-sm">
              <li>Navigate to the backend directory</li>
              <li>Install dependencies: <code className="bg-background px-2 py-1 rounded">pip install -r requirements.txt</code></li>
              <li>Start the server: <code className="bg-background px-2 py-1 rounded">python main.py</code></li>
              <li>Refresh this page</li>
            </ol>
          </div>
          <button 
            onClick={checkBackendConnection}
            className="mt-6 bg-primary text-primary-foreground px-6 py-2 rounded-lg hover:bg-primary/90"
          >
            Check Connection
          </button>
        </div>
      </div>
    );
  }

  if (currentStep === 'loading') {
    return (
      <div className="stress-analysis-container min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary mx-auto mb-4"></div>
          <h2 className="text-2xl font-semibold text-primary mb-2">Analyzing Your Responses</h2>
          <p className="text-muted-foreground">
            Our AI system is processing your stress assessment and generating personalized recommendations...
          </p>
          <div className="mt-4 text-sm text-muted-foreground">
            This may take a few moments as we analyze your responses.
          </div>
        </div>
      </div>
    );
  }

  if (currentStep === 'results' && analysis) {
    return (
      <StressResults
        responses={responses}
        analysis={analysis}
        onStartOver={handleStartOver}
        onDownloadPDF={handleDownloadPDF}
        onDownloadCSV={handleDownloadCSV}
      />
    );
  }

  return (
    <StressQuestionnaire onComplete={handleQuestionnaireComplete} />
  );
};

export default Index;
