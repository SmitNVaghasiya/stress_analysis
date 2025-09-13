import React from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  Download, 
  FileText,
  FileSpreadsheet,
  Brain,
  Activity,
  RotateCcw
} from 'lucide-react';
import { Link } from 'react-router-dom';

interface QuestionResponse {
  questionId: string;
  questionText: string;
  answer: number | string;
}

import { AnalysisResult } from '@/utils/api'; // Import the new AnalysisResult interface

interface StressResultsProps {
  responses: QuestionResponse[];
  analysis: AnalysisResult; // Use the new AnalysisResult interface
  onStartOver: () => void;
  onDownloadPDF: () => void;
  onDownloadCSV: () => void;
}

const getStressCategoryColor = (category: string) => {
  switch (category) {
    case 'Low to Very Low Stress': return 'stress-result-low';
    case 'Moderate Stress': return 'stress-result-medium';
    case 'High Stress': return 'stress-result-high';
    case 'Very High Stress': return 'stress-result-high'; // Using high for very high as well
    default: return 'stress-result-low';
  }
};

const StressResults: React.FC<StressResultsProps> = ({
  responses,
  analysis,
  onStartOver,
  onDownloadPDF,
  onDownloadCSV
}) => {
  
  // Use responses from props if available, otherwise use responses from analysis
  const allResponses = responses.length > 0 ? responses : (analysis.responses || []);
  
  // Filter responses to get only demographic questions (those that start with 'D')
  const demographicResponses = allResponses.filter(response => 
    response.questionId.startsWith('D') && 
    response.answer !== undefined && 
    response.answer !== null && 
    response.answer !== ''
  );

  // Filter responses to get only stress questions (those that start with 'S')
  const stressResponses = allResponses.filter(response => 
    response.questionId.startsWith('S') && 
    response.answer !== undefined && 
    response.answer !== null && 
    response.answer !== ''
  );
  
  

  return (
    <div className="stress-analysis-container min-h-screen py-8 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl text-primary mb-4">Your Stress Analysis Results</h1>
          <p className="text-muted-foreground text-lg">
            Based on your responses, here's your personalized stress assessment and recommendations.
          </p>
        </div>

        {/* Main Results */}
        <div className="grid md:grid-cols-2 gap-6 mb-8">
          {/* Stress Category */}
          <Card className={`stress-card p-6 ${getStressCategoryColor(analysis.category_string)}`}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg">Your Stress Level</h3>
            </div>
            <div className="text-2xl mb-2">{analysis.category_string}</div>
            <div className="text-sm opacity-75">
              Total Score: {analysis.total_score}
            </div>
          </Card>

          {/* Counselling Message */}
          <Card className="stress-card p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg">Counselling Recommendation</h2>
            </div>
            <div className="text-lg mb-3 space-y-2">
              <p className="leading-relaxed">{analysis.counselling_message}</p>
            </div>
          </Card>
        </div>

        {/* Personalized Advice (using counselling_message) */}
        <Card className="stress-card p-6 mb-8">
          <h3 className="text-lg mb-4 flex items-center gap-2">
            Personalized Recommendations
          </h3>
          <div className="bg-muted/50 p-4 rounded-lg">
            <p className="text-foreground leading-relaxed">{analysis.counselling_message}</p>
          </div>
        </Card>

        {/* Demographic Summary */}
        {demographicResponses.length > 0 && (
          <Card className="stress-card p-6 mb-8">
            <h3 className="text-lg mb-4 flex items-center gap-2">
              <Brain className="w-5 h-5 text-primary" />
              Your Profile Summary
            </h3>
            <div className="grid md:grid-cols-2 gap-4">
              {demographicResponses.map((response) => (
                <div key={response.questionId} className="p-3 bg-muted/30 rounded-lg">
                  <p className="text-sm font-medium text-muted-foreground mb-1">
                    {response.questionText}
                  </p>
                  <p className="text-foreground font-semibold">{response.answer}</p>
                </div>
              ))}
            </div>
          </Card>
        )}

        {/* Stress Responses Summary */}
        {stressResponses.length > 0 && (
          <Card className="stress-card p-6 mb-8">
            <h3 className="text-lg mb-4 flex items-center gap-2">
              <Activity className="w-5 h-5 text-primary" />
              Your Stress Responses
            </h3>
            <div className="space-y-3">
              {stressResponses.map((response) => (
                <div key={response.questionId} className="p-3 bg-muted/30 rounded-lg">
                  <p className="text-sm font-medium text-muted-foreground mb-1">
                    {response.questionText}
                  </p>
                  <p className="text-foreground font-semibold">Stress Level: {response.answer}</p>
                </div>
              ))}
            </div>
          </Card>
        )}

        {/* Actions */}
        <div className="flex flex-wrap gap-4 justify-center">
          <Button onClick={onStartOver} variant="outline" size="lg" className="flex items-center gap-2">
            <RotateCcw className="w-4 h-4" />
            Take Assessment Again
          </Button>
          
          <Button onClick={onDownloadCSV} variant="outline" size="lg" className="flex items-center gap-2">
            <FileSpreadsheet className="w-4 h-4" />
            Download CSV
          </Button>
          
          <Button onClick={onDownloadPDF} size="lg" className="flex items-center gap-2">
            <FileText className="w-4 h-4" />
            Download PDF Report
          </Button>
        </div>
        
        {/* Navigation back to QR page */}
        <div className="text-center mt-8">
          <Link to="/" className="text-blue-600 hover:underline">
            Back to QR Code Page
          </Link>
        </div>
      </div>
    </div>
  );
};

export default StressResults;