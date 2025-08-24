import React from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  Download, 
  Brain, 
  Heart, 
  AlertTriangle, 
  Clock, 
  CheckCircle, 
  XCircle,
  FileText,
  FileSpreadsheet
} from 'lucide-react';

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

interface StressResultsProps {
  responses: QuestionResponse[];
  analysis: StressAnalysis;
  onStartOver: () => void;
  onDownloadPDF: () => void;
  onDownloadCSV: () => void;
}

const StressResults: React.FC<StressResultsProps> = ({
  responses,
  analysis,
  onStartOver,
  onDownloadPDF,
  onDownloadCSV
}) => {
  const getStressLevelColor = (level: string) => {
    switch (level) {
      case 'Low': return 'stress-result-low';
      case 'Medium': return 'stress-result-medium';
      case 'High': return 'stress-result-high';
      default: return 'stress-result-low';
    }
  };

  const getStressIcon = (level: string) => {
    switch (level) {
      case 'Low': return <CheckCircle className="w-8 h-8 text-stress-low" />;
      case 'Medium': return <AlertTriangle className="w-8 h-8 text-stress-medium" />;
      case 'High': return <XCircle className="w-8 h-8 text-stress-high" />;
      default: return <CheckCircle className="w-8 h-8 text-stress-low" />;
    }
  };

  const getUrgencyIcon = (urgency: string) => {
    switch (urgency) {
      case 'Immediate': return <XCircle className="w-5 h-5 text-stress-high" />;
      case 'Soon': return <Clock className="w-5 h-5 text-stress-medium" />;
      case 'Can Wait': return <CheckCircle className="w-5 h-5 text-stress-low" />;
      default: return <Clock className="w-5 h-5 text-stress-medium" />;
    }
  };

  const getCounselingIcon = (type: string) => {
    if (type.toLowerCase().includes('academic')) return <Brain className="w-5 h-5" />;
    if (type.toLowerCase().includes('relationship') || type.toLowerCase().includes('family')) return <Heart className="w-5 h-5" />;
    return <AlertTriangle className="w-5 h-5" />;
  };

  const totalStressScore = responses.reduce((sum, response) => sum + response.answer, 0);
  const maxPossibleScore = responses.length * 7;
  const stressPercentage = (totalStressScore / maxPossibleScore) * 100;

  const highStressResponses = responses.filter(r => r.answer >= 5);
  const significantStressAreas = responses.filter(r => r.answer >= 3);

  return (
    <div className="stress-analysis-container min-h-screen py-8 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-primary mb-4">Your Stress Analysis Results</h1>
          <p className="text-muted-foreground text-lg">
            Based on your responses, here's your personalized stress assessment and recommendations.
          </p>
        </div>

        {/* Main Results */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          {/* Stress Level */}
          <Card className={`stress-card p-6 ${getStressLevelColor(analysis.stressLevel)}`}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-lg">Stress Level</h3>
              {getStressIcon(analysis.stressLevel)}
            </div>
            <div className="text-3xl font-bold mb-2">{analysis.stressLevel}</div>
            <div className="text-sm opacity-75">
              Overall Score: {totalStressScore}/{maxPossibleScore}
            </div>
            <Progress value={stressPercentage} className="mt-3 h-2" />
          </Card>

          {/* Counseling Type */}
          <Card className="stress-card p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-lg">Counseling Type</h3>
              {getCounselingIcon(analysis.counselingType)}
            </div>
            <div className="text-xl font-bold mb-2">{analysis.counselingType}</div>
            <Badge variant="secondary" className="text-xs">
              Recommended Focus Area
            </Badge>
          </Card>

          {/* Urgency */}
          <Card className="stress-card p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-lg">Urgency Level</h3>
              {getUrgencyIcon(analysis.urgency)}
            </div>
            <div className="text-xl font-bold mb-2">{analysis.urgency}</div>
            <div className="text-sm text-muted-foreground">
              {analysis.urgency === 'Immediate' && 'Seek support as soon as possible'}
              {analysis.urgency === 'Soon' && 'Consider scheduling support within 1-2 weeks'}
              {analysis.urgency === 'Can Wait' && 'Monitor your situation and seek support if needed'}
            </div>
          </Card>
        </div>

        {/* Personalized Advice */}
        <Card className="stress-card p-6 mb-8">
          <h3 className="font-semibold text-lg mb-4 flex items-center gap-2">
            <Heart className="w-5 h-5 text-primary" />
            Personalized Recommendations
          </h3>
          <div className="bg-muted/50 p-4 rounded-lg">
            <p className="text-foreground leading-relaxed">{analysis.advice}</p>
          </div>
          <div className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
            <Brain className="w-4 h-4" />
            ML Confidence: {analysis.mlConfidence}%
          </div>
        </Card>

        {/* Detailed Analysis */}
        <div className="grid md:grid-cols-2 gap-6 mb-8">
          {/* High Stress Areas */}
          <Card className="stress-card p-6">
            <h3 className="font-semibold text-lg mb-4 text-stress-high-foreground">
              High Stress Areas ({highStressResponses.length})
            </h3>
            <div className="space-y-3 max-h-64 overflow-y-auto">
              {highStressResponses.length > 0 ? (
                highStressResponses.map((response) => (
                  <div key={response.questionId} className="p-3 bg-muted/30 rounded-lg">
                    <div className="flex justify-between items-start gap-2">
                      <p className="text-sm text-foreground leading-relaxed flex-1">
                        {response.questionText}
                      </p>
                      <Badge 
                        className={`ml-2 ${response.answer >= 6 ? 'bg-stress-high text-stress-high-foreground' : 'bg-stress-medium text-stress-medium-foreground'}`}
                      >
                        {response.answer}/7
                      </Badge>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-muted-foreground text-sm">No high-stress areas identified. This is positive!</p>
              )}
            </div>
          </Card>

          {/* Areas for Attention */}
          <Card className="stress-card p-6">
            <h3 className="font-semibold text-lg mb-4 text-stress-medium-foreground">
              Areas for Attention ({significantStressAreas.length})
            </h3>
            <div className="space-y-3 max-h-64 overflow-y-auto">
              {significantStressAreas.length > 0 ? (
                significantStressAreas.slice(0, 5).map((response) => (
                  <div key={response.questionId} className="p-3 bg-muted/30 rounded-lg">
                    <div className="flex justify-between items-start gap-2">
                      <p className="text-sm text-foreground leading-relaxed flex-1">
                        {response.questionText}
                      </p>
                      <Badge variant="secondary">
                        {response.answer}/7
                      </Badge>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-muted-foreground text-sm">No significant stress areas identified.</p>
              )}
            </div>
          </Card>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap gap-4 justify-center">
          <Button onClick={onStartOver} variant="outline" size="lg">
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
      </div>
    </div>
  );
};

export default StressResults;