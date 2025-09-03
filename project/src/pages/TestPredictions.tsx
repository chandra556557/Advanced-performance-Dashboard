import React from 'react';
import PredictionTest from '../components/PredictionTest';

const TestPredictionsPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 p-4">
      <div className="max-w-6xl mx-auto">
        <PredictionTest theme="light" />
      </div>
    </div>
  );
};

export default TestPredictionsPage;