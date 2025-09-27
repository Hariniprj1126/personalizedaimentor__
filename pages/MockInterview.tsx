
import React, { useState, useEffect, useCallback } from 'react';
import { InterviewQuestion, InterviewFeedback } from '../types';
import { getMockInterviewQuestions } from '../services/mockDataService';
import { getInterviewFeedback } from '../services/geminiService';
import Card from '../components/Card';
import Loader from '../components/Loader';
import { Lightbulb, ThumbsUp, TrendingUp } from 'lucide-react';

const MockInterview: React.FC = () => {
  const [questions, setQuestions] = useState<InterviewQuestion[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState<InterviewQuestion | null>(null);
  const [userAnswer, setUserAnswer] = useState('');
  const [feedback, setFeedback] = useState<InterviewFeedback | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const allQuestions = getMockInterviewQuestions();
    setQuestions(allQuestions);
    setCurrentQuestion(allQuestions[0] || null);
  }, []);

  const handleGetFeedback = useCallback(async () => {
    if (!currentQuestion || !userAnswer.trim()) {
      setError('Please provide an answer before getting feedback.');
      return;
    }
    setIsLoading(true);
    setError('');
    setFeedback(null);
    try {
      const result = await getInterviewFeedback(currentQuestion.question, userAnswer);
      setFeedback(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
    }
  }, [currentQuestion, userAnswer]);

  const handleNextQuestion = () => {
    setUserAnswer('');
    setFeedback(null);
    setError('');
    const currentIndex = questions.findIndex(q => q.id === currentQuestion?.id);
    const nextIndex = (currentIndex + 1) % questions.length;
    setCurrentQuestion(questions[nextIndex]);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Card title="Mock Interview Session">
        {currentQuestion ? (
          <div className="space-y-4">
            <div className="p-4 bg-base-200 rounded-lg">
              <p className="text-sm font-semibold text-primary">{currentQuestion.category} Question</p>
              <p className="text-lg text-gray-800 font-medium mt-1">{currentQuestion.question}</p>
            </div>
            <textarea
              value={userAnswer}
              onChange={(e) => setUserAnswer(e.target.value)}
              placeholder="Type your answer here..."
              className="w-full h-40 p-3 border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent transition"
              disabled={isLoading}
            />
            <div className="flex justify-between items-center">
              <button
                onClick={handleNextQuestion}
                className="px-5 py-2 bg-gray-200 text-gray-800 font-semibold rounded-lg hover:bg-gray-300 transition-colors"
                disabled={isLoading}
              >
                Next Question
              </button>
              <button
                onClick={handleGetFeedback}
                className="px-5 py-2 bg-secondary text-white font-semibold rounded-lg shadow-md hover:bg-blue-700 transition-colors disabled:bg-gray-400"
                disabled={isLoading || !userAnswer.trim()}
              >
                {isLoading ? 'Analyzing...' : 'Get Feedback'}
              </button>
            </div>
          </div>
        ) : (
          <p>Loading questions...</p>
        )}
      </Card>

      {error && <div className="p-4 text-red-700 bg-red-100 rounded-lg">{error}</div>}

      {isLoading && (
        <Card title="Analyzing your answer...">
          <Loader message="The AI is thinking..." />
        </Card>
      )}

      {feedback && (
        <Card title="AI Feedback">
          <div className="space-y-6">
            <div>
              <h4 className="flex items-center text-lg font-semibold text-green-700 mb-2">
                <ThumbsUp className="w-5 h-5 mr-2" /> Strengths
              </h4>
              <ul className="list-disc list-inside space-y-1 text-gray-600">
                {feedback.strengths.map((item, i) => <li key={i}>{item}</li>)}
              </ul>
            </div>
            <div>
              <h4 className="flex items-center text-lg font-semibold text-yellow-700 mb-2">
                <TrendingUp className="w-5 h-5 mr-2" /> Areas for Improvement
              </h4>
              <ul className="list-disc list-inside space-y-1 text-gray-600">
                {feedback.improvements.map((item, i) => <li key={i}>{item}</li>)}
              </ul>
            </div>
            <div>
              <h4 className="flex items-center text-lg font-semibold text-blue-700 mb-2">
                <Lightbulb className="w-5 h-5 mr-2" /> Sample Answer
              </h4>
              <p className="p-4 bg-blue-50 border-l-4 border-blue-500 rounded-r-lg text-gray-700 italic">
                {feedback.sampleAnswer}
              </p>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
};

export default MockInterview;
