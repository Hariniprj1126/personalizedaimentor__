
import React, { useState, useEffect } from 'react';
import { AptitudeQuestion } from '../types';
import { getMockAptitudeQuestions } from '../services/mockDataService';
import Card from '../components/Card';

const AptitudeTest: React.FC = () => {
  const [questions, setQuestions] = useState<AptitudeQuestion[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, string>>({});
  const [showResults, setShowResults] = useState(false);
  const [score, setScore] = useState(0);

  useEffect(() => {
    setQuestions(getMockAptitudeQuestions());
  }, []);

  const handleAnswerSelect = (questionId: number, answer: string) => {
    setSelectedAnswers({ ...selectedAnswers, [questionId]: answer });
  };

  const handleSubmit = () => {
    let newScore = 0;
    questions.forEach(q => {
      if (selectedAnswers[q.id] === q.correctAnswer) {
        newScore++;
      }
    });
    setScore(newScore);
    setShowResults(true);
  };
  
  const resetTest = () => {
    setCurrentQuestionIndex(0);
    setSelectedAnswers({});
    setShowResults(false);
    setScore(0);
  }

  if (showResults) {
    return (
      <Card title="Test Results">
        <div className="text-center">
          <h3 className="text-2xl font-bold">You Scored</h3>
          <p className="text-5xl font-extrabold text-primary my-4">{score} / {questions.length}</p>
          <p className="text-lg text-gray-600 mb-6">That's {((score / questions.length) * 100).toFixed(0)}%!</p>
          <button
            onClick={resetTest}
            className="px-6 py-2 bg-primary text-white font-semibold rounded-lg shadow-md hover:bg-blue-700 transition-colors"
          >
            Try Again
          </button>
        </div>
      </Card>
    );
  }

  const currentQuestion = questions[currentQuestionIndex];
  if (!currentQuestion) return <div>Loading questions...</div>;

  return (
    <Card title={`Aptitude Test - Question ${currentQuestionIndex + 1}/${questions.length}`}>
      <div className="space-y-6">
        <p className="text-lg font-medium text-gray-800">{currentQuestion.question}</p>
        <div className="space-y-3">
          {currentQuestion.options.map((option, index) => (
            <label key={index} className={`flex items-center p-4 border rounded-lg cursor-pointer transition-all ${selectedAnswers[currentQuestion.id] === option ? 'border-primary bg-blue-50' : 'border-gray-300'}`}>
              <input
                type="radio"
                name={`question-${currentQuestion.id}`}
                value={option}
                checked={selectedAnswers[currentQuestion.id] === option}
                onChange={() => handleAnswerSelect(currentQuestion.id, option)}
                className="h-4 w-4 text-primary focus:ring-primary border-gray-300"
              />
              <span className="ml-3 text-gray-700">{option}</span>
            </label>
          ))}
        </div>
        <div className="flex justify-between items-center pt-4">
          <button
            onClick={() => setCurrentQuestionIndex(prev => prev - 1)}
            disabled={currentQuestionIndex === 0}
            className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg disabled:opacity-50"
          >
            Previous
          </button>
          {currentQuestionIndex === questions.length - 1 ? (
            <button
              onClick={handleSubmit}
              className="px-6 py-2 bg-green-600 text-white font-semibold rounded-lg shadow-md hover:bg-green-700 transition-colors"
            >
              Submit
            </button>
          ) : (
            <button
              onClick={() => setCurrentQuestionIndex(prev => prev + 1)}
              className="px-6 py-2 bg-primary text-white font-semibold rounded-lg shadow-md hover:bg-blue-700 transition-colors"
            >
              Next
            </button>
          )}
        </div>
      </div>
    </Card>
  );
};

export default AptitudeTest;
