import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Brain, Heart, AlertCircle, Shuffle } from 'lucide-react';
import questionsData from '@/data/questions.json';

interface QuestionResponse {
  questionId: string;
  questionText: string;
  answer: number | string;
}

interface StressQuestionnaireProps {
  onComplete: (responses: QuestionResponse[]) => void;
}

const StressQuestionnaire: React.FC<StressQuestionnaireProps> = ({ onComplete }) => {
  const [responses, setResponses] = useState<Record<string, number | string>>({});

  // Filter out entry headers for counting actual questions
  const actualQuestions = questionsData.questions.filter(q => !q.id.includes('_ENTRY'));
  const totalQuestions = actualQuestions.length;
  const answeredQuestions = Object.keys(responses).length;
  const progress = (answeredQuestions / totalQuestions) * 100;

  const handleResponseChange = (questionId: string, value: number | string) => {
    setResponses(prev => ({
      ...prev,
      [questionId]: value
    }));
  };

  const handleSubmit = () => {
    const formattedResponses: QuestionResponse[] = actualQuestions.map(q => ({
      questionId: q.id,
      questionText: q.question,
      answer: responses[q.id] || (q.selectOptions ? q.selectOptions[0] : 0)
    }));
    
    onComplete(formattedResponses);
  };

  const fillRandomData = () => {
    const randomResponses: Record<string, number | string> = {};
    
    actualQuestions.forEach(question => {
      if (question.selectOptions) {
        // For demographic questions, randomly select an option
        const randomIndex = Math.floor(Math.random() * question.selectOptions.length);
        randomResponses[question.id] = question.selectOptions[randomIndex];
      } else {
        // For stress questions, randomly select a stress level (0-7)
        const randomStressLevel = Math.floor(Math.random() * 8);
        randomResponses[question.id] = randomStressLevel;
      }
    });
    
    setResponses(randomResponses);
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

  const isQuestionAnswered = (questionId: string) => {
    return responses.hasOwnProperty(questionId);
  };

  const allQuestionsAnswered = actualQuestions.every(q => isQuestionAnswered(q.id));

  return (
    <div className="stress-analysis-container min-h-screen py-8 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-primary mb-4">Stress Level Assessment</h1>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Please answer all questions to complete your stress assessment. Demographic questions help us understand your background, while stress questions help us assess your stress levels.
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

        {/* Test Helper Buttons */}
        <Card className="stress-card mb-8 p-6">
          <div className="flex flex-wrap gap-4 justify-center">
            <Button
              onClick={fillRandomData}
              variant="outline"
              className="flex items-center gap-2"
            >
              <Shuffle className="w-4 h-4" />
              Fill Random Data (Testing)
            </Button>
            <Button
              onClick={() => setResponses({})}
              variant="outline"
              className="flex items-center gap-2"
            >
              <AlertCircle className="w-4 h-4" />
              Clear All Responses
            </Button>
          </div>
          <p className="text-xs text-muted-foreground text-center mt-2">
            Use these buttons to quickly test the questionnaire functionality
          </p>
        </Card>

        {/* All Questions */}
        <Card className="stress-card p-6 mb-8">
          <div className="space-y-6">
            {questionsData.questions.map((question, index) => {
              // Skip entry headers for question numbering
              const questionNumber = question.id.includes('_ENTRY') ? null : 
                actualQuestions.findIndex(q => q.id === question.id) + 1;

              if (question.id.includes('_ENTRY')) {
                return (
                  <div key={question.id} className={getQuestionStyle(question.id)}>
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-accent rounded-full flex items-center justify-center">
                        <span className="text-accent-foreground font-bold text-sm">
                          {question.id === 'DEMOGRAPHICS_ENTRY' ? '👤' : '😰'}
                        </span>
                      </div>
                      <h3 className="text-accent-foreground text-lg font-semibold">
                        {question.question}
                      </h3>
                    </div>
                  </div>
                );
              }

              return (
                <div key={question.id} className={getQuestionStyle(question.id)}>
                  <div className="space-y-3">
                    <div className="flex items-start gap-3">
                      <span className="text-sm font-medium text-muted-foreground min-w-[3rem]">
                        {questionNumber}.
                      </span>
                      <h3 className="font-medium leading-relaxed text-foreground">
                        {question.question}
                      </h3>
                    </div>
                    
                    <div className="ml-12">
                      {question.selectOptions ? (
                        // Demographic question with select options
                        <Select
                          value={responses[question.id] as string || ''}
                          onValueChange={(value) => handleResponseChange(question.id, value)}
                        >
                          <SelectTrigger className="w-full max-w-md">
                            <SelectValue placeholder="Select an option" />
                          </SelectTrigger>
                          <SelectContent>
                            {question.selectOptions.map((option) => (
                              <SelectItem key={option} value={option}>
                                {option}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      ) : (
                        // Stress question with scale options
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
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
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