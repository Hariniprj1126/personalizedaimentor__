
import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts';
import { CheckCircle, Target, BrainCircuit, Code, TrendingUp, MessageSquare, Bot, Lightbulb, Star, Trophy, Clock, Zap } from 'lucide-react';
import Card from '../components/Card';
import Loader from '../components/Loader';
import { ProgressData, CodingStats, MentorAnalytics, MentorSuggestions, AIFeedback, FeedbackAnalytics } from '../types';
import { getMockProgressData } from '../services/mockDataService';
import { codingApiService } from '../services/codingApiService';
import { aiMentorApiService } from '../services/aiMentorApiService';
import { aiFeedbackApiService } from '../services/aiFeedbackApiService';
import { getOverallFeedback } from '../services/geminiService';

const Dashboard: React.FC = () => {
  const [progress, setProgress] = useState<ProgressData | null>(null);
  const [codingStats, setCodingStats] = useState<CodingStats | null>(null);
  const [mentorAnalytics, setMentorAnalytics] = useState<MentorAnalytics | null>(null);
  const [mentorSuggestions, setMentorSuggestions] = useState<MentorSuggestions | null>(null);
  const [aiFeedback, setAiFeedback] = useState<AIFeedback | null>(null);
  const [feedbackAnalytics, setFeedbackAnalytics] = useState<FeedbackAnalytics | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedbackLoading, setFeedbackLoading] = useState(false);

  // Mock user ID - in real app, this would come from auth context
  const userId = 'user123';

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        setError('');
        
        // Try to fetch real data first, fallback to mock data
        try {
          const [progressData, statsData, analyticsData, suggestionsData, feedbackData, feedbackAnalyticsData] = await Promise.all([
            codingApiService.getProgress(userId),
            codingApiService.getStats(),
            aiMentorApiService.getAnalytics(userId).catch(() => null),
            aiMentorApiService.getSuggestions(userId).catch(() => null),
            aiFeedbackApiService.getPersonalizedFeedback(userId).catch(() => null),
            aiFeedbackApiService.getAnalytics(userId).catch(() => null)
          ]);
          setProgress(progressData);
          setCodingStats(statsData);
          setMentorAnalytics(analyticsData?.analytics || null);
          setMentorSuggestions(suggestionsData);
          setAiFeedback(feedbackData?.feedback || null);
          setFeedbackAnalytics(feedbackAnalyticsData?.analytics || null);
        } catch (apiError) {
          console.warn('API not available, using mock data:', apiError);
          const progressData = getMockProgressData();
          setProgress(progressData);
          setCodingStats({
            total: progressData.coding.total,
            easy: progressData.coding.easy,
            medium: progressData.coding.medium,
            hard: progressData.coding.hard
          });
          
          // Fallback to old feedback system
          try {
            const feedback = await getOverallFeedback(progressData);
            setAiFeedback({
              overallScore: 75,
              strengths: ['Consistent practice', 'Good progress'],
              improvements: ['Focus on harder problems'],
              recommendations: ['Continue daily practice'],
              motivationalMessage: feedback,
              nextSteps: ['Solve more medium problems'],
              focusAreas: ['Algorithms', 'Data Structures'],
              estimatedTimeToGoal: '8-10 weeks'
            });
          } catch (feedbackError) {
            console.warn('Feedback generation failed:', feedbackError);
          }
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An unknown error occurred.');
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchData();
  }, []);

  const refreshAIFeedback = async () => {
    try {
      setFeedbackLoading(true);
      const feedbackData = await aiFeedbackApiService.getPersonalizedFeedback(userId);
      setAiFeedback(feedbackData.feedback);
    } catch (err) {
      console.error('Error refreshing AI feedback:', err);
    } finally {
      setFeedbackLoading(false);
    }
  };

  const chartData = [
    { name: 'Easy', solved: progress?.coding.easy || 0, total: codingStats?.easy || 0 },
    { name: 'Medium', solved: progress?.coding.medium || 0, total: codingStats?.medium || 0 },
    { name: 'Hard', solved: progress?.coding.hard || 0, total: codingStats?.hard || 0 },
  ];

  const completionPercentage = codingStats ? 
    Math.round((progress?.coding.solved || 0) / codingStats.total * 100) : 0;

  // Prepare data for category pie chart
  const categoryData = mentorAnalytics?.categoryStats.map(item => ({
    name: item._id,
    value: item.count,
    color: {
      'algorithm': '#3B82F6',
      'data-structure': '#10B981',
      'problem-solving': '#8B5CF6',
      'general': '#6B7280'
    }[item._id] || '#6B7280'
  })) || [];

  return (
    <div className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white p-6 rounded-xl shadow-md flex items-center space-x-4">
              <div className="p-3 bg-green-100 rounded-full"><CheckCircle className="w-8 h-8 text-green-600" /></div>
              <div>
                <p className="text-sm text-gray-500">Coding Problems Solved</p>
                <p className="text-2xl font-bold">{progress?.coding.solved} / {codingStats?.total || progress?.coding.total}</p>
                <p className="text-xs text-gray-400">{completionPercentage}% complete</p>
              </div>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-md flex items-center space-x-4">
              <div className="p-3 bg-blue-100 rounded-full"><Star className="w-8 h-8 text-blue-600" /></div>
              <div>
                <p className="text-sm text-gray-500">AI Progress Score</p>
                <p className="text-2xl font-bold">{aiFeedback?.overallScore || 0}/100</p>
                <p className="text-xs text-gray-400">Overall Rating</p>
              </div>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-md flex items-center space-x-4">
              <div className="p-3 bg-purple-100 rounded-full"><MessageSquare className="w-8 h-8 text-purple-600" /></div>
              <div>
                <p className="text-sm text-gray-500">AI Mentor Chats</p>
                <p className="text-2xl font-bold">{mentorAnalytics?.totalChats || 0}</p>
                <p className="text-xs text-gray-400">{mentorAnalytics?.totalSessions || 0} sessions</p>
              </div>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-md flex items-center space-x-4">
              <div className="p-3 bg-yellow-100 rounded-full"><Trophy className="w-8 h-8 text-yellow-600" /></div>
              <div>
                <p className="text-sm text-gray-500">Consistency Score</p>
                <p className="text-2xl font-bold">{feedbackAnalytics?.consistencyScore || 0}/100</p>
                <p className="text-xs text-gray-400">Learning Pattern</p>
              </div>
            </div>
          </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card 
          title="Personalized AI Feedback" 
          className="lg:col-span-2"
          action={
            <button
              onClick={refreshAIFeedback}
              disabled={feedbackLoading}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center space-x-2"
            >
              <Zap className="w-4 h-4" />
              <span>{feedbackLoading ? 'Refreshing...' : 'Refresh Feedback'}</span>
            </button>
          }
        >
          {isLoading && <Loader message="Generating your feedback..." />}
          {error && <div className="text-red-500 bg-red-100 p-4 rounded-lg">{error}</div>}
          {aiFeedback && !isLoading && (
            <div className="space-y-6">
              {/* Overall Score */}
              <div className="text-center p-6 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg">
                <div className="text-4xl font-bold text-blue-600 mb-2">{aiFeedback.overallScore}/100</div>
                <div className="text-lg text-gray-600 mb-4">Overall Progress Score</div>
                <div className="text-sm text-gray-500">{aiFeedback.estimatedTimeToGoal}</div>
              </div>

              {/* Motivational Message */}
              <div className="p-4 bg-green-50 border-l-4 border-green-400 rounded">
                <div className="flex items-start space-x-3">
                  <Lightbulb className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                  <p className="text-gray-700">{aiFeedback.motivationalMessage}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Strengths */}
                <div className="space-y-3">
                  <h4 className="font-semibold text-green-600 flex items-center space-x-2">
                    <CheckCircle className="w-5 h-5" />
                    <span>Strengths</span>
                  </h4>
                  <ul className="space-y-2">
                    {aiFeedback.strengths.map((strength, index) => (
                      <li key={index} className="flex items-start space-x-2">
                        <div className="w-2 h-2 bg-green-500 rounded-full mt-2 flex-shrink-0"></div>
                        <span className="text-sm text-gray-600">{strength}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Areas for Improvement */}
                <div className="space-y-3">
                  <h4 className="font-semibold text-orange-600 flex items-center space-x-2">
                    <Target className="w-5 h-5" />
                    <span>Areas for Improvement</span>
                  </h4>
                  <ul className="space-y-2">
                    {aiFeedback.improvements.map((improvement, index) => (
                      <li key={index} className="flex items-start space-x-2">
                        <div className="w-2 h-2 bg-orange-500 rounded-full mt-2 flex-shrink-0"></div>
                        <span className="text-sm text-gray-600">{improvement}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Recommendations */}
              <div className="space-y-3">
                <h4 className="font-semibold text-blue-600 flex items-center space-x-2">
                  <BrainCircuit className="w-5 h-5" />
                  <span>Recommendations</span>
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {aiFeedback.recommendations.map((recommendation, index) => (
                    <div key={index} className="p-3 bg-blue-50 rounded-lg border border-blue-200">
                      <p className="text-sm text-gray-700">{recommendation}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Next Steps */}
              <div className="space-y-3">
                <h4 className="font-semibold text-purple-600 flex items-center space-x-2">
                  <Clock className="w-5 h-5" />
                  <span>Next Steps</span>
                </h4>
                <div className="space-y-2">
                  {aiFeedback.nextSteps.map((step, index) => (
                    <div key={index} className="flex items-start space-x-3 p-3 bg-purple-50 rounded-lg">
                      <div className="w-6 h-6 bg-purple-600 text-white rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0">
                        {index + 1}
                      </div>
                      <span className="text-sm text-gray-700">{step}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Focus Areas */}
              <div className="space-y-3">
                <h4 className="font-semibold text-gray-700">Focus Areas</h4>
                <div className="flex flex-wrap gap-2">
                  {aiFeedback.focusAreas.map((area, index) => (
                    <span key={index} className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm">
                      {area}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card title="Coding Progress by Difficulty">
          <div style={{ width: '100%', height: 300 }}>
            <ResponsiveContainer>
              <BarChart data={chartData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                <XAxis dataKey="name" stroke="#9CA3AF" fontSize={12} />
                <YAxis stroke="#9CA3AF" fontSize={12} />
                <Tooltip 
                  wrapperClassName="!bg-white !border-gray-300 !rounded-md !shadow-lg"
                  formatter={(value, name) => [
                    name === 'solved' ? `${value} solved` : `${value} total`,
                    name === 'solved' ? 'Solved' : 'Total'
                  ]}
                />
                <Legend iconSize={10} />
                <Bar dataKey="solved" fill="#10B981" radius={[4, 4, 0, 0]} name="solved" />
                <Bar dataKey="total" fill="#E5E7EB" radius={[4, 4, 0, 0]} name="total" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card title="AI Mentor Chat Categories">
          {categoryData.length > 0 ? (
            <div style={{ width: '100%', height: 300 }}>
              <ResponsiveContainer>
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {categoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="flex items-center justify-center h-64 text-gray-500">
              <div className="text-center">
                <Bot className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                <p>No AI mentor chats yet</p>
                <p className="text-sm">Start chatting to see analytics</p>
              </div>
            </div>
          )}
        </Card>
      </div>

      {/* AI Mentor Suggestions */}
      {mentorSuggestions && mentorSuggestions.suggestions.length > 0 && (
        <Card title="AI Mentor Suggestions">
          <div className="space-y-4">
            {mentorSuggestions.suggestions.slice(0, 3).map((suggestion, index) => (
              <div key={index} className="flex items-start space-x-3 p-3 bg-blue-50 rounded-lg">
                <Lightbulb className="h-5 w-5 text-blue-600 mt-0.5 flex-shrink-0" />
                <p className="text-sm text-gray-700">{suggestion}</p>
              </div>
            ))}
            {mentorSuggestions.recentTopics.length > 0 && (
              <div className="mt-4">
                <p className="text-sm font-medium text-gray-700 mb-2">Recent Topics:</p>
                <div className="flex flex-wrap gap-2">
                  {mentorSuggestions.recentTopics.map((topic, index) => (
                    <span key={index} className="px-2 py-1 bg-gray-100 text-gray-600 rounded-full text-xs">
                      {topic}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </Card>
      )}
    </div>
  );
};

export default Dashboard;
