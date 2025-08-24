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
  const [currentSection, setCurrentSection] = useState(0);

  const sections = [
    { title: "Living Environment", questions: questionsData.questions.slice(0, 4), icon: <Heart className="w-5 h-5" /> },
    { title: "Academic Environment", questions: questionsData.questions.slice(4, 9), icon: <Brain className="w-5 h-5" /> },
    { title: "Family Relations", questions: questionsData.questions.slice(9, 13), icon: <Heart className="w-5 h-5" /> },
    { title: "Health Concerns", questions: questionsData.questions.slice(13, 17), icon: <AlertCircle className="w-5 h-5" /> },
    { title: "Academic Performance", questions: questionsData.questions.slice(17, 21), icon: <Brain className="w-5 h-5" /> },
    { title: "Legal Issues", questions: questionsData.questions.slice(21, 23), icon: <AlertCircle className="w-5 h-5" /> },
    { title: "Social Comparison", questions: questionsData.questions.slice(23, 27), icon: <Heart className="w-5 h-5" /> },
    { title: "Personal Safety", questions: questionsData.questions.slice(27, 28), icon: <AlertCircle className="w-5 h-5" /> },
    { title: "Loss & Separation", questions: questionsData.questions.slice(28, 30), icon: <Heart className="w-5 h-5" /> },
    { title: "Recognition & Achievement", questions: questionsData.questions.slice(30, 32), icon: <Brain className="w-5 h-5" /> }
  ];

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

        {/* Section Navigation */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-2 mb-8">
          {sections.map((section, index) => (
            <Button
              key={index}
              variant={currentSection === index ? "default" : "outline"}
              size="sm"
              onClick={() => setCurrentSection(index)}
              className="flex items-center gap-2 text-xs"
            >
              {section.icon}
              {section.title}
            </Button>
          ))}
        </div>

        {/* Current Section Questions */}
        <Card className="stress-card p-6 mb-8">
          <div className="flex items-center gap-3 mb-6">
            {sections[currentSection].icon}
            <h2 className="text-xl font-semibold text-primary">
              {sections[currentSection].title}
            </h2>
          </div>

          <div className="space-y-6">
            {sections[currentSection].questions.map((question) => (
              <div key={question.id} className="space-y-3">
                <h3 className="font-medium text-foreground leading-relaxed">
                  {question.question}
                </h3>
                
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
            ))}
          </div>
        </Card>

        {/* Navigation */}
        <div className="flex justify-between items-center">
          <Button
            variant="outline"
            onClick={() => setCurrentSection(Math.max(0, currentSection - 1))}
            disabled={currentSection === 0}
          >
            Previous Section
          </Button>

          {currentSection < sections.length - 1 ? (
            <Button
              onClick={() => setCurrentSection(currentSection + 1)}
            >
              Next Section
            </Button>
          ) : (
            <Button
              onClick={handleSubmit}
              disabled={!allQuestionsAnswered}
              className="bg-primary hover:bg-primary/90 text-primary-foreground px-8"
            >
              {allQuestionsAnswered ? 'Complete Assessment' : `Answer ${totalQuestions - answeredQuestions} more questions`}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

export default StressQuestionnaire;