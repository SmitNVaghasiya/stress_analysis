import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Brain, Heart, AlertCircle } from 'lucide-react';
import questionsData from '@/data/questions.json';

interface QuestionResponse {
  questionId: string;
  questionText: string;
  answer: number;
}

interface StressQuestionnaireProps {
  onComplete: (responses: QuestionResponse[]) => void;
}

const StressQuestionnaire: React.FC<StressQuestionnaireProps> = ({ onComplete }) => {
  const [responses, setResponses] = useState<Record<string, number>>({});

  const totalQuestions = questionsData.questions.length;
  const answeredQuestions = Object.keys(responses).length;
  const progress = (answeredQuestions / totalQuestions) * 100;

  const handleResponseChange = (questionId: string, value: number) => {
    setResponses(prev => ({
      ...prev,
      [questionId]: value
    }));
  };

  const handleSubmit = () => {
    const formattedResponses: QuestionResponse[] = questionsData.questions.map(q => ({
      questionId: q.id,
      questionText: q.question,
      answer: responses[q.id] || 0
    }));
    
    onComplete(formattedResponses);
  };

  const getScaleColor = (value: number) => {
    if (value <= 2) return 'bg-stress-low text-stress-low-foreground';
    if (value <= 4) return 'bg-stress-medium text-stress-medium-foreground';
    return 'bg-stress-high text-stress-high-foreground';
  };

  const getQuestionStyle = (questionId: string) => {
    if (questionId.includes('_ENTRY')) {
      return 'bg-accent/20 border-l-4 border-l-accent pl-6 py-4 rounded-lg mb-6';
    }
    return 'mb-6';
  };

  const allQuestionsAnswered = answeredQuestions === totalQuestions;

  return (
    <div className="stress-analysis-container min-h-screen py-8 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-primary mb-4">Stress Level Assessment</h1>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Please rate each situation based on how much stress it would cause you, from 0 (no stress) to 7 (unbearable stress).
          </p>
        </div>

        {/* Progress */}
        <Card className="stress-card mb-8 p-6">
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm font-medium text-muted-foreground">
              Progress: {answeredQuestions} of {totalQuestions} questions
            </span>
            <Badge variant="secondary">{Math.round(progress)}% Complete</Badge>
          </div>
          <Progress value={progress} className="h-2" />
        </Card>

        {/* All Questions */}
        <Card className="stress-card p-6 mb-8">
          <div className="space-y-6">
            {questionsData.questions.map((question, index) => (
              <div key={question.id} className={getQuestionStyle(question.id)}>
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <span className="text-sm font-medium text-muted-foreground min-w-[3rem]">
                      {index + 1}.
                    </span>
                    <h3 className={`font-medium leading-relaxed ${
                      question.id.includes('_ENTRY') 
                        ? 'text-accent-foreground text-lg font-semibold' 
                        : 'text-foreground'
                    }`}>
                      {question.question}
                    </h3>
                  </div>
                  
                  <div className="ml-12">
                    <div className="grid grid-cols-4 md:grid-cols-8 gap-2">
                      {questionsData.scaleOptions.map((option) => (
                        <button
                          key={option.value}
                          onClick={() => handleResponseChange(question.id, option.value)}
                          className={`stress-scale-option p-3 rounded-lg border-2 text-center transition-all hover:scale-105 ${
                            responses[question.id] === option.value
                              ? `${getScaleColor(option.value)} border-current shadow-md`
                              : 'bg-card border-border hover:border-accent'
                          }`}
                        >
                          <div className="font-bold text-lg">{option.value}</div>
                          <div className="text-xs mt-1 opacity-75">{option.label}</div>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Submit Button */}
        <div className="flex justify-center">
          <Button
            onClick={handleSubmit}
            disabled={!allQuestionsAnswered}
            className="bg-primary hover:bg-primary/90 text-primary-foreground px-8 py-3 text-lg"
          >
            {allQuestionsAnswered ? 'Complete Assessment' : `Answer ${totalQuestions - answeredQuestions} more questions`}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default StressQuestionnaire;