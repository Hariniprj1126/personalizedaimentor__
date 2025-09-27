import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { CodingProblem } from '../types';
import { codingApiService } from '../services/codingApiService';
import { ArrowLeft, CheckCircle, Circle, Code, Play, RotateCcw } from 'lucide-react';

const ProblemDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [problem, setProblem] = useState<CodingProblem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedLanguage, setSelectedLanguage] = useState<'javascript' | 'python' | 'java' | 'cpp'>('javascript');
  const [code, setCode] = useState('');
  const [output, setOutput] = useState('');
  const [running, setRunning] = useState(false);
  const [activeTab, setActiveTab] = useState<'problem' | 'solution' | 'submissions'>('problem');

  const userId = 'user123';

  useEffect(() => {
    if (id) {
      loadProblem();
    }
  }, [id]);

  const loadProblem = async () => {
    try {
      setLoading(true);
      setError(null);
      const problemData = await codingApiService.getProblem(parseInt(id!), userId);
      setProblem(problemData);
      
      // Set initial code based on selected language
      if (problemData.starterCode) {
        setCode(problemData.starterCode[selectedLanguage] || '');
      }
    } catch (err) {
      setError('Failed to load problem. Please try again.');
      console.error('Error loading problem:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleLanguageChange = (lang: 'javascript' | 'python' | 'java' | 'cpp') => {
    setSelectedLanguage(lang);
    if (problem?.starterCode) {
      setCode(problem.starterCode[lang] || '');
    }
  };

  const handleRunCode = async () => {
    setRunning(true);
    setOutput('Running your code...');
    
    // Simulate code execution (in real app, this would call a code execution service)
    setTimeout(() => {
      setOutput('Code executed successfully!\nOutput: Hello World');
      setRunning(false);
    }, 2000);
  };

  const handleSubmit = async () => {
    setRunning(true);
    setOutput('Submitting your solution...');
    
    // Simulate submission (in real app, this would call submission API)
    setTimeout(() => {
      setOutput('Solution submitted successfully!\nAll test cases passed.');
      setRunning(false);
    }, 3000);
  };

  const handleToggleSolved = async () => {
    if (!problem) return;
    
    try {
      const result = await codingApiService.toggleProblemStatus(problem.id, userId);
      setProblem(prev => prev ? { ...prev, solved: result.solved } : null);
    } catch (err) {
      setError('Failed to update problem status. Please try again.');
      console.error('Error toggling problem status:', err);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-gray-600">Loading problem...</p>
        </div>
      </div>
    );
  }

  if (error || !problem) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-4">{error || 'Problem not found'}</p>
          <button
            onClick={() => navigate('/coding')}
            className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Back to Problems
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => navigate('/coding')}
                className="flex items-center space-x-2 text-gray-600 hover:text-gray-900"
              >
                <ArrowLeft className="h-5 w-5" />
                <span>Back to Problems</span>
              </button>
              <div className="h-6 w-px bg-gray-300"></div>
              <h1 className="text-xl font-semibold text-gray-900">{problem.title}</h1>
            </div>
            <div className="flex items-center space-x-4">
              <button
                onClick={handleToggleSolved}
                className="flex items-center space-x-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                {problem.solved ? (
                  <CheckCircle className="h-5 w-5 text-green-500" />
                ) : (
                  <Circle className="h-5 w-5 text-gray-300" />
                )}
                <span>{problem.solved ? 'Solved' : 'Mark as Solved'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Problem Description */}
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow-sm border p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-gray-900">Problem Description</h2>
                <div className="flex space-x-2">
                  <span className={`px-3 py-1 text-sm font-medium rounded-full ${
                    problem.difficulty === 'Easy' ? 'bg-green-100 text-green-800' :
                    problem.difficulty === 'Medium' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-red-100 text-red-800'
                  }`}>
                    {problem.difficulty}
                  </span>
                </div>
              </div>
              
              <div className="prose max-w-none">
                <p className="text-gray-700 mb-4">{problem.description}</p>
                
                {problem.constraints && (
                  <div className="mb-4">
                    <h3 className="font-semibold text-gray-900 mb-2">Constraints:</h3>
                    <pre className="bg-gray-50 p-3 rounded text-sm text-gray-700 whitespace-pre-wrap">
                      {problem.constraints}
                    </pre>
                  </div>
                )}

                {problem.examples && problem.examples.length > 0 && (
                  <div className="mb-4">
                    <h3 className="font-semibold text-gray-900 mb-2">Examples:</h3>
                    {problem.examples.map((example, index) => (
                      <div key={index} className="mb-3 p-3 bg-gray-50 rounded">
                        <div className="mb-2">
                          <strong>Input:</strong>
                          <pre className="text-sm text-gray-700 mt-1">{example.input}</pre>
                        </div>
                        <div className="mb-2">
                          <strong>Output:</strong>
                          <pre className="text-sm text-gray-700 mt-1">{example.output}</pre>
                        </div>
                        {example.explanation && (
                          <div>
                            <strong>Explanation:</strong>
                            <p className="text-sm text-gray-700 mt-1">{example.explanation}</p>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {problem.tags && problem.tags.length > 0 && (
                  <div className="mb-4">
                    <h3 className="font-semibold text-gray-900 mb-2">Tags:</h3>
                    <div className="flex flex-wrap gap-2">
                      {problem.tags.map(tag => (
                        <span key={tag} className="px-2 py-1 text-xs bg-blue-100 text-blue-600 rounded">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {problem.companies && problem.companies.length > 0 && (
                  <div className="mb-4">
                    <h3 className="font-semibold text-gray-900 mb-2">Companies:</h3>
                    <div className="flex flex-wrap gap-2">
                      {problem.companies.map(company => (
                        <span key={company} className="px-2 py-1 text-xs bg-green-100 text-green-600 rounded">
                          {company}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Hints */}
            {problem.hints && problem.hints.length > 0 && (
              <div className="bg-white rounded-lg shadow-sm border p-6">
                <h3 className="font-semibold text-gray-900 mb-3">Hints:</h3>
                <ul className="space-y-2">
                  {problem.hints.map((hint, index) => (
                    <li key={index} className="text-sm text-gray-700">
                      {index + 1}. {hint}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Code Editor */}
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow-sm border">
              {/* Editor Header */}
              <div className="flex items-center justify-between p-4 border-b">
                <div className="flex items-center space-x-4">
                  <div className="flex items-center space-x-2">
                    <Code className="h-5 w-5 text-gray-500" />
                    <span className="font-medium text-gray-900">Code Editor</span>
                  </div>
                  <select
                    value={selectedLanguage}
                    onChange={(e) => handleLanguageChange(e.target.value as any)}
                    className="px-3 py-1 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-primary"
                  >
                    <option value="javascript">JavaScript</option>
                    <option value="python">Python</option>
                    <option value="java">Java</option>
                    <option value="cpp">C++</option>
                  </select>
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={handleRunCode}
                    disabled={running}
                    className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
                  >
                    <Play className="h-4 w-4" />
                    <span>Run</span>
                  </button>
                  <button
                    onClick={handleSubmit}
                    disabled={running}
                    className="flex items-center space-x-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                  >
                    <CheckCircle className="h-4 w-4" />
                    <span>Submit</span>
                  </button>
                </div>
              </div>

              {/* Code Editor */}
              <div className="p-4">
                <textarea
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  className="w-full h-96 p-4 border border-gray-300 rounded-lg font-mono text-sm focus:ring-2 focus:ring-primary focus:border-transparent resize-none"
                  placeholder="Write your code here..."
                />
              </div>
            </div>

            {/* Output */}
            <div className="bg-white rounded-lg shadow-sm border">
              <div className="flex items-center justify-between p-4 border-b">
                <h3 className="font-medium text-gray-900">Output</h3>
                <button
                  onClick={() => setOutput('')}
                  className="flex items-center space-x-2 px-3 py-1 text-sm text-gray-600 hover:text-gray-900"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>Clear</span>
                </button>
              </div>
              <div className="p-4">
                <pre className="text-sm text-gray-700 whitespace-pre-wrap min-h-[100px]">
                  {output || 'Run your code to see output here...'}
                </pre>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProblemDetail;
