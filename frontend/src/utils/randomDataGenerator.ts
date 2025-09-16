import randomDemographicData from '@/data/random_demographic_data.json';

interface Question {
  id: string;
  question: string;
  selectOptions?: 'input' | string[];
  isEntry?: boolean;
  isClusterEntry?: boolean;
  clusterName?: string;
}

export const generateRandomResponse = (question: Question): string | number => {
  // Handle entry questions (no response needed)
  if (question.isEntry || question.isClusterEntry) {
    return '';
  }

  // Handle input fields
  if (question.selectOptions === 'input') {
    // Handle specific input types for random data generation
    if (question.question === 'Age') {
      return String(Math.floor(Math.random() * (60 - 18 + 1)) + 18); // Age between 18 and 60
    } else if (question.question === 'Email Address') {
      return `test${Math.floor(Math.random() * 1000)}@example.com`;
    } else if (question.question === 'Last Exam Marks (%)') {
      return String(Math.floor(Math.random() * 101)); // Marks between 0 and 100
    } else if (question.question === 'Gender') {
      return Math.random() > 0.5 ? 'Male' : 'Female';
    } else {
      // Check if we have specific data for this question
      const questionKey = question.question as keyof typeof randomDemographicData;
      if (Object.prototype.hasOwnProperty.call(randomDemographicData, questionKey)) {
        const options = randomDemographicData[questionKey];
        if (Array.isArray(options) && options.length > 0) {
          const randomIndex = Math.floor(Math.random() * options.length);
          return String(options[randomIndex]);
        }
      }
      // Generic text for other inputs
      return `Random Text ${Math.floor(Math.random() * 100)}`;
    }
  } 
  // Handle select fields with options
  else if (Array.isArray(question.selectOptions) && question.selectOptions.length > 0) {
    const randomIndex = Math.floor(Math.random() * question.selectOptions.length);
    return question.selectOptions[randomIndex];
  } 
  // Otherwise, it's a stress scale question
  else {
    // Stress question with scale options (0-7)
    return Math.floor(Math.random() * 8); // Return number, not string
  }
};

export const fillAllQuestionsWithRandomData = (allQuestions: Question[]) => {
  const responses: Record<string, string | number> = {};
  
  allQuestions.forEach((question: Question) => {
    // Skip entry questions
    if (!question.isEntry && !question.isClusterEntry) {
      responses[question.id] = generateRandomResponse(question);
    }
  });
  
  return responses;
};