import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AlertCircle, Shuffle } from 'lucide-react';
import questionsData from '@/data/questions.json';
import { Input } from '@/components/ui/input';
import { useForm, Controller } from 'react-hook-form';
import * as z from 'zod';
import { fillAllQuestionsWithRandomData } from '@/utils/randomDataGenerator';
import PublicNavbar from '@/components/PublicNavbar';

interface QuestionResponse {
  questionId: string;
  questionText: string;
  answer: number | string;
}

interface StressQuestionnaireProps {
  onComplete: (responses: QuestionResponse[]) => void;
}

// Helper to transform the new JSON structure
const transformQuestions = () => {
  const demographicOptions: Record<string, string[]> = {
    "Area of residence": ["Urban", "Rural"],
    "Birth Order": ["Only Child", "Middle Child", "Youngest", "First Born"],
    "12th Class Subject Stream": ["Other", "Commerce", "Science (PCB)", "Maths (PCM)", "Humanities/Arts", "Vocational"],
    "Type of family": ["Nuclear", "Joint"],
    "Parent's marital status": ["Married", "Separated", "Divorced"],
    "Mother's education": ["No formal education", "Primary (5th)", "Middle (8th)", "Secondary (10th)", "Higher Secondary (12th)", "Graduate", "Post graduate", "Doctorate"],
    "Father's education": ["No formal education", "Primary (5th)", "Middle (8th)", "Secondary (10th)", "Higher Secondary (12th)", "Graduate", "Post graduate", "Doctorate"],
    "Family Income (Annually)": ["Below Rs. 1,20,000", "Rs. 1,20,000 - Rs. 3,00,000", "Rs. 3,00,001 - Rs. 6,00,000", "Rs. 6,00,001 - Rs. 12,00,000", "Above Rs. 12,00,000"],
    "Accommodation Type": ["Hostel", "Localite (with family)", "Staying with relatives", "PG (Paying guest)"],
    "Category": ["General", "OBC", "SC", "ST", "Foreign National", "NRI"],
    "Are you a Morning Bird or Night Owl?": ["I rise with the sun", "I'm alive after midnight", "Depends on exams", "I don't even know anymore"],
    "Your take in parties?": ["No parties, please. I like my peace", "Only if close friends are there", "Love them! I'm the life of the party", "Meh. I prefer chill hangouts", "I like hosting more than attending"],
    "Beach or mountain?": ["Beach baby", "Mountain soul", "I love both equally", "Neither - give me a cityscape!", "Anywhere with wi-fi"],
  };

  const demographicQuestions = Object.entries((questionsData as unknown as { demographic_factors: Record<string, string[]> }).demographic_factors).map(([questionText, options], i: number) => {
    let selectOptions: string[] | 'input' | undefined = undefined;
    if (Array.isArray(options)) {
      if (options.length === 0) {
        selectOptions = 'input'; // If empty array, make it an input field
      } else {
        selectOptions = options; // If not empty, keep the options
      }
    } else {
      selectOptions = 'input'; // Default to input for all other cases
    }

    return {
      id: `D${i + 1}`,
      question: questionText,
      selectOptions: selectOptions
    };
  });

  const stressQuestions: Array<{ id: string; question: string; isEntry: boolean; clusterName: string }> = [];
  Object.entries((questionsData as unknown as { stress_question_clusters: Record<string, { cluster_name: string; questions: string[] }> }).stress_question_clusters).forEach(([clusterId, cluster]) => {
    // Add an entry question for the cluster
    stressQuestions.push({
      id: `CLUSTER_ENTRY_${clusterId}`,
      question: cluster.cluster_name, // Use cluster_name as the question
      isEntry: true, // Mark as an entry question
      clusterName: cluster.cluster_name, // Keep for potential future use or context
    });
    cluster.questions.forEach((q: string, index: number) => {
      stressQuestions.push({
        id: `S_${clusterId}_${index + 1}`,
        question: q,
        isClusterEntry: false,
        clusterName: cluster.cluster_name,
      });
    });
  });

  const allQuestions = [
    { id: 'DEMOGRAPHICS_ENTRY', question: 'Tell us about your personal, family, and lifestyle background', isEntry: true },
    ...demographicQuestions,
    { id: 'STRESS_ENTRY', question: 'Now tell us about your stress-related experiences', isEntry: true },
    ...stressQuestions
  ];

  const scaleOptions: { label: string; value: number }[] = Object.entries((questionsData as unknown as { response_mapping: Record<string, string> }).response_mapping).map(([label, value]) => ({ label, value: Number(value) }));

  return { allQuestions, scaleOptions };
};

// Define Zod schema for demographic questions
const demographicValidationSchema = z.object({
  "D1": z.string().min(1, "Gender is required."), // Gender
  "D2": z.string().email("Invalid email address.").optional().or(z.literal("")), // Email Address
  "D3": z.preprocess(
    (val) => Number(val),
    z.number().int("Age must be an integer.").min(0, "Age cannot be negative.").max(120, "Age cannot exceed 120.").optional().or(z.literal(0))
  ), // Age
  "D4": z.preprocess(
    (val) => Number(val),
    z.number().int("Marks must be an integer.").min(0, "Marks cannot be negative.").max(100, "Marks cannot exceed 100.").optional().or(z.literal(0))
  ), // Last Exam Marks (%)
  // For other demographic fields that are now inputs, we can make them optional strings
  "D5": z.string().optional(), // District
  "D6": z.string().optional(), // State
  "D7": z.string().optional(), // Country
  "D8": z.string().optional(), // Area of residence
  "D9": z.string().optional(), // Birth Order
  "D10": z.string().optional(), // Department name
  "D11": z.string().optional(), // 12th Class Subject Stream
  "D12": z.string().optional(), // Type of family
  "D13": z.string().optional(), // Parent's marital status
  "D14": z.string().optional(), // Mother's education
  "D15": z.string().optional(), // Father's education
  "D16": z.string().optional(), // Family Income (Annually)
  "D17": z.string().optional(), // Accommodation Type
  "D18": z.string().optional(), // Category
  "D19": z.string().optional(), // Are you a Morning Bird or Night Owl?
  "D20": z.string().optional(), // What's your vibe on sexual orientation?
  "D21": z.string().optional(), // Your take in parties?
  "D22": z.string().optional(), // Beach or mountain?
  "D23": z.string().optional(), // Course you are enrolled in
}).partial(); // Use partial to make all fields optional initially, then refine as needed


const StressQuestionnaire: React.FC<StressQuestionnaireProps> = ({ onComplete }) => {
  const { allQuestions, scaleOptions } = transformQuestions();

  // Dynamically create a default values object for useForm
  const defaultValues: Record<string, string | number | null> = {};
  allQuestions.forEach(q => {
    if (!q.isEntry && !q.isClusterEntry) {
      if (q.selectOptions === 'input') {
        defaultValues[q.id] = ''; // Default for input fields
      } else if (Array.isArray(q.selectOptions) && q.selectOptions.length > 0) {
        defaultValues[q.id] = ''; // Default to empty for select fields to avoid auto-selection
      } else {
        defaultValues[q.id] = null; // Default to null for stress scale questions
      }
    }
  });

  const form = useForm<Record<string, string | number | null>>({
    defaultValues: defaultValues,
    mode: "onChange" // Validate on change
  });

  const { register, handleSubmit, setValue, watch, reset, formState: { errors } } = form;

  const responses = watch(); // Watch all form values

  // Load saved progress from localStorage when component mounts
  useEffect(() => {
    console.log('Component mounted - checking for saved progress...');
    const savedProgress = localStorage.getItem('stressQuestionnaireProgress');
    console.log('Saved progress found:', savedProgress);
    if (savedProgress) {
      try {
        const parsedData = JSON.parse(savedProgress);
        console.log('Parsed saved data:', parsedData);
        
        // Handle both old and new data structures
        const responsesData = parsedData.responses || parsedData;
        
        // Show when the data was last saved (for user feedback)
        if (parsedData.lastModified) {
          console.log('Data was last saved at:', parsedData.lastModified);
        }
        
        // Set each saved value in the form
        Object.entries(responsesData).forEach(([key, value]) => {
          console.log(`Setting value for ${key}:`, value);
          setValue(key, value, { shouldValidate: true });
        });
        console.log('Finished loading saved progress');
      } catch (e) {
        console.error('Error parsing saved progress:', e);
        // Clear invalid saved data
        localStorage.removeItem('stressQuestionnaireProgress');
      }
    } else {
      console.log('No saved progress found');
    }
  }, [setValue]); // Add setValue to dependencies

  // Save progress to localStorage whenever form values change
  useEffect(() => {
    // Don't save on initial mount when responses might be empty or just default values
    if (Object.keys(responses).length === 0) {
      console.log('Skipping save - no responses yet');
      return;
    }
    
    // Only save if there are actual user-entered values (not just defaults)
    const hasUserInput = Object.values(responses).some(value => 
      value !== '' && value !== null && value !== undefined
    );
    
    if (hasUserInput) {
      try {
        console.log('Saving responses due to user input:', responses);
        // Enhanced data structure with metadata
        const progressData = {
          responses: responses,
          lastModified: new Date().toISOString(),
          version: "1.0"
        };
        localStorage.setItem('stressQuestionnaireProgress', JSON.stringify(progressData));
        console.log('Save completed');
      } catch (e) {
        console.error('Error saving progress to localStorage:', e);
      }
    } else {
      console.log('Skipping save - no user input detected');
    }
  }, [responses]); // Run whenever responses change

  // Clear saved progress after successful submission
  const handleSuccessfulSubmission = () => {
    console.log('handleSuccessfulSubmission called - removing saved progress');
    localStorage.removeItem('stressQuestionnaireProgress');
  };

  const actualQuestions = allQuestions.filter(q => !q.isEntry && !q.isClusterEntry);
  const totalQuestions = actualQuestions.length;
  const answeredQuestions = actualQuestions.filter(q => 
    Object.prototype.hasOwnProperty.call(responses, q.id) && 
    responses[q.id] !== '' && 
    responses[q.id] !== undefined &&
    responses[q.id] !== null
  ).length;
  const progress = (answeredQuestions / totalQuestions) * 100;

  const handleResponseChange = (questionId: string, value: number | string) => {
    // This function is no longer needed as we're using Controller from react-hook-form
  };

  const onSubmit = (data: Record<string, string | number | null>) => { // Renamed to onSubmit for handleSubmit
    // Debug: Log the data being sent
    console.log('Form data being sent:', data);
    
    // Use the data from react-hook-form directly
    const formattedResponses: QuestionResponse[] = actualQuestions.map((q: { id: string; clusterName?: string; question: string }) => ({
      questionId: q.id,
      questionText: q.clusterName ? `[${q.clusterName}] ${q.question}` : q.question,
      answer: data[q.id] !== undefined ? data[q.id] : '' // Keep original data types
    }));
    
    // Debug: Log the formatted responses
    console.log('Formatted responses:', formattedResponses);
    
    // Clear saved progress
    console.log('Clearing saved progress after successful submission');
    handleSuccessfulSubmission();
    
    onComplete(formattedResponses);
  };

  const fillRandomData = () => {
    console.log('Fill Random Data button clicked');
    try {
      const randomResponses = fillAllQuestionsWithRandomData(actualQuestions);
      console.log('Generated random responses:', randomResponses);
      
      // Set all values using react-hook-form
      Object.entries(randomResponses).forEach(([questionId, value]) => {
        console.log(`Setting random value for ${questionId}:`, value);
        setValue(questionId, value, { shouldValidate: true });
      });
      
      // Save random data with metadata
      const progressData = {
        responses: randomResponses,
        lastModified: new Date().toISOString(),
        version: "1.0"
      };
      localStorage.setItem('stressQuestionnaireProgress', JSON.stringify(progressData));
      console.log('Saved random data with metadata');
    } catch (e) {
      console.error('Error filling random data:', e);
    }
  };

  const getScaleColor = (value: number) => {
    if (value <= 2) return 'bg-stress-low text-stress-low-foreground';
    if (value <= 4) return 'bg-stress-medium text-stress-medium-foreground';
    return 'bg-stress-high text-stress-high-foreground';
  };

  const getQuestionStyle = (question: { id: string; isEntry: boolean }) => {
    if (question.isEntry) {
      // Differentiate between main entry and cluster entry styles if needed, or use a single style
      if (question.id === 'DEMOGRAPHICS_ENTRY' || question.id === 'STRESS_ENTRY') {
        return 'bg-accent/20 border-l-4 border-l-accent pl-6 py-4 rounded-lg mb-6';
      } else { // This will be for cluster entries
        return 'bg-secondary/20 border-l-4 border-l-secondary pl-6 py-4 rounded-lg mt-8 mb-4';
      }
    }
    return 'mb-6';
  };

  const allQuestionsAnswered = actualQuestions.every((q: { id: string }) => 
  Object.prototype.hasOwnProperty.call(responses, q.id) && 
  responses[q.id] !== '' && 
  responses[q.id] !== undefined &&
  responses[q.id] !== null
);

  return (
    <>
      <PublicNavbar />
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
              onClick={() => {
                console.log('Clear All Responses button clicked');
                reset();
                localStorage.removeItem('stressQuestionnaireProgress');
                console.log('Cleared saved progress from localStorage');
              }}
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
            {allQuestions.map((question: { id: string; isEntry: boolean; isClusterEntry?: boolean; clusterName?: string; question: string }) => {
              const questionNumber = !question.isEntry && !question.isClusterEntry ? 
                actualQuestions.findIndex(q => q.id === question.id) + 1 : null;

              if (question.isEntry) { // Changed from || question.isClusterEntry
                return (
                  <div key={question.id} className={getQuestionStyle(question)}>
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 ${question.id === 'DEMOGRAPHICS_ENTRY' || question.id === 'STRESS_ENTRY' ? 'bg-accent' : 'bg-secondary'} rounded-full flex items-center justify-center`}> {/* Adjusted color logic */}
                        <span className="text-accent-foreground font-bold text-sm">
                          {question.id === 'DEMOGRAPHICS_ENTRY' ? '👤' : '😰'}
                        </span>
                      </div>
                      <h3 className="text-accent-foreground text-lg font-semibold">
                        {question.question}
                      </h3>
                      {/* Removed Badge display for clusterName */}
                    </div>
                  </div>
                );
              }

              return (
                <div key={question.id} className={getQuestionStyle(question)}>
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
                        question.selectOptions === 'input' ? (
                            <> {/* Add React.Fragment */}
                                <Controller
                          name={question.id}
                          control={form.control}
                          render={({ field }) => (
                            <Input
                              type={question.question === 'Age' || question.question === 'Last Exam Marks (%)' ? 'number' : 'text'} // Set type based on question
                              {...field}
                              placeholder={
                                  question.question === 'Age' ? 'Enter your age' :
                                  question.question === 'Email Address' ? 'Enter your email' :
                                  question.question === 'Last Exam Marks (%)' ? 'Enter your marks' :
                                  'Enter your response'
                              }
                              className="w-full max-w-md"
                            />
                          )}
                        />
                                {errors[question.id] && (
                                    <p className="text-red-500 text-sm mt-1">
                                        {errors[question.id]?.message as string}
                                    </p>
                                )}
                            </> // Close React.Fragment
                        ) : (
                        <>
                        <Controller
                          name={question.id}
                          control={form.control}
                          render={({ field }) => (
                            <Select
                              value={field.value || ''}
                              onValueChange={field.onChange}
                            >
                              <SelectTrigger className="w-full max-w-md">
                                <SelectValue placeholder="Select an option" />
                              </SelectTrigger>
                              <SelectContent>
                                {Array.isArray(question.selectOptions) && question.selectOptions.map((option) => (
                                  <SelectItem key={option} value={option}>
                                    {option}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          )}
                        />
                        {errors[question.id] && (
                            <p className="text-red-500 text-sm mt-1">
                                {errors[question.id]?.message as string}
                            </p>
                        )}
                        </>
                      )) : (
                        // Stress question with scale options
                        <Controller
                          name={question.id}
                          control={form.control}
                          render={({ field }) => (
                            <div className="grid grid-cols-4 md:grid-cols-8 gap-2">
                              {scaleOptions.map((option) => (
                                <button
                                  key={option.value as React.Key}
                                  onClick={() => field.onChange(option.value)}
                                  className={`stress-scale-option p-3 rounded-lg border-2 text-center transition-all hover:scale-105 ${
                                    field.value === option.value
                                      ? `${getScaleColor(option.value as number)} border-current shadow-md`
                                      : 'bg-card border-border hover:border-accent'
                                  }`}
                                >
                                  <div className="font-bold text-lg">{option.value as number}</div>
                                  <div className="text-xs mt-1 opacity-75">{option.label as string}</div>
                                </button>
                              ))}
                            </div>
                          )}
                        />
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
            onClick={handleSubmit(onSubmit)} // Use handleSubmit from react-hook-form
            disabled={answeredQuestions < totalQuestions} // Disable if not all questions are answered
            className="bg-primary hover:bg-primary/90 text-primary-foreground px-8 py-3 text-lg"
          >
            {answeredQuestions === totalQuestions ? 'Complete Assessment' : `Answer ${totalQuestions - answeredQuestions} more questions`}
          </Button>
        </div>
      </div>
    </div>
  </>
  );
};

export default StressQuestionnaire;