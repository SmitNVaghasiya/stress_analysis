import React, { useState } from 'react';
import StressQuestionnaire from '@/components/StressQuestionnaire';
import StressResults from '@/components/StressResults';
import { runMLStressAnalysis, runLLMAnalysis, downloadCSV, downloadPDF } from '@/utils/stressAnalysis';
import { useToast } from '@/hooks/use-toast';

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

const Index = () => {
  const [currentStep, setCurrentStep] = useState<'questionnaire' | 'loading' | 'results'>('questionnaire');
  const [responses, setResponses] = useState<QuestionResponse[]>([]);
  const [analysis, setAnalysis] = useState<StressAnalysis | null>(null);
  const { toast } = useToast();

  const handleQuestionnaireComplete = async (questionnaireResponses: QuestionResponse[]) => {
    setCurrentStep('loading');
    setResponses(questionnaireResponses);
    
    try {
      // Simulate processing time for better UX
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Run ML analysis
      const mlResult = runMLStressAnalysis(questionnaireResponses);
      
      // Run LLM analysis
      const llmResult = await runLLMAnalysis(questionnaireResponses, mlResult);
      
      setAnalysis(llmResult);
      setCurrentStep('results');
      
      toast({
        title: "Analysis Complete",
        description: "Your stress assessment has been successfully analyzed.",
      });
      
    } catch (error) {
      console.error('Analysis failed:', error);
      toast({
        title: "Analysis Failed",
        description: "There was an error processing your assessment. Please try again.",
        variant: "destructive",
      });
      setCurrentStep('questionnaire');
    }
  };

  const handleStartOver = () => {
    setCurrentStep('questionnaire');
    setResponses([]);
    setAnalysis(null);
  };

  const handleDownloadCSV = () => {
    if (responses && analysis) {
      downloadCSV(responses, analysis);
      toast({
        title: "Download Started",
        description: "Your CSV report is being downloaded.",
      });
    }
  };

  const handleDownloadPDF = () => {
    if (responses && analysis) {
      downloadPDF(responses, analysis);
      toast({
        title: "Download Started", 
        description: "Your PDF report is being downloaded.",
      });
    }
  };

  if (currentStep === 'loading') {
    return (
      <div className="stress-analysis-container min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary mx-auto mb-4"></div>
          <h2 className="text-2xl font-semibold text-primary mb-2">Analyzing Your Responses</h2>
          <p className="text-muted-foreground">
            Our AI is processing your stress assessment and generating personalized recommendations...
          </p>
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
