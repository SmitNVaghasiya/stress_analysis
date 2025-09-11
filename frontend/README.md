# Stress Compass AI Frontend

A modern React-based frontend for the Stress Compass AI application, built with TypeScript, Tailwind CSS, and shadcn/ui components.

## Features

- **Interactive Questionnaire**: Dynamic form that adapts to different question types
- **Demographic Questions**: Select-based questions for personal background information
- **Stress Assessment**: Scale-based questions (0-7) for stress level evaluation
- **Real-time Progress Tracking**: Visual progress indicator and question counter
- **Responsive Design**: Mobile-first design that works on all devices
- **Modern UI Components**: Built with shadcn/ui and Tailwind CSS
- **Type Safety**: Full TypeScript support for better development experience

## Question Structure

The application supports two types of questions:

### 1. Demographic Questions (Q1-Q13)
- **Type**: Select dropdown options
- **Purpose**: Collect background information for better analysis
- **Examples**: Area of residence, birth order, family type, education level, etc.

### 2. Stress Questions (S1-S23)
- **Type**: Stress scale (0-7)
- **Purpose**: Assess stress levels in various life situations
- **Scale**:
  - 0: Did not experience this
  - 1: Experienced this, but no stress at all
  - 2: Very little stress
  - 3: Somewhat stress
  - 4: Average stress
  - 5: Much stress
  - 6: Too much stress
  - 7: Unbearable stress

## Component Architecture

### Main Components

- **`StressQuestionnaire`**: Renders the interactive questionnaire
- **`StressResults`**: Displays analysis results and recommendations
- **`Index`**: Main page that manages the application flow

### Key Features

- **Dynamic Question Rendering**: Automatically detects question type and renders appropriate input
- **Progress Tracking**: Shows completion percentage and question count
- **Section Headers**: Visual separators for different question categories
- **Responsive Grid**: Adapts stress scale layout for different screen sizes
- **Form Validation**: Ensures all questions are answered before submission

## Styling

The application uses a comprehensive design system with:

- **CSS Variables**: HSL color definitions for consistent theming
- **Tailwind CSS**: Utility-first CSS framework
- **Custom Components**: Stress-specific styling classes
- **Dark Mode Support**: Automatic theme switching
- **Gradient Backgrounds**: Subtle visual enhancements

### Stress Color Scheme

- **Low Stress**: Green tones (142 76% 36%)
- **Medium Stress**: Yellow/Orange tones (38 92% 50%)
- **High Stress**: Red tones (0 84% 60%)

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn
- Backend server running on localhost:8000

### Installation

```bash
cd frontend
npm install
```

### Development

```bash
npm run dev
```

The application will be available at `http://localhost:5173`

### Building for Production

```bash
npm run build
```

## Data Flow

1. **Question Loading**: Questions are loaded from `src/data/questions.json`
2. **User Input**: Users interact with demographic selects and stress scales
3. **Form Submission**: Responses are sent to the backend API
4. **Analysis**: Backend processes responses using ML and LLM
5. **Results Display**: Frontend renders personalized stress analysis
6. **Export Options**: Users can download CSV or PDF reports

## File Structure

```
src/
├── components/
│   ├── StressQuestionnaire.tsx    # Main questionnaire component
│   ├── StressResults.tsx          # Results display component
│   └── ui/                        # shadcn/ui components
├── data/
│   └── questions.json             # Question definitions
├── utils/
│   └── api.ts                     # API communication
├── pages/
│   └── Index.tsx                  # Main application page
└── index.css                      # Global styles and CSS variables
```

## Customization

### Adding New Questions

1. Update `src/data/questions.json`
2. Add new question objects with appropriate `id`, `question`, and `selectOptions` (if applicable)
3. The frontend will automatically render new questions

### Modifying Styling

- Update CSS variables in `src/index.css`
- Modify Tailwind classes in component files
- Add new component classes in the `@layer components` section

### API Integration

- Update API endpoints in `src/utils/api.ts`
- Modify request/response interfaces as needed
- Ensure backend compatibility with the new question structure

## Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## Contributing

1. Follow the existing code style and patterns
2. Ensure TypeScript types are properly defined
3. Test on multiple screen sizes
4. Update documentation for any new features

## License

This project is part of the Stress Compass AI application.
