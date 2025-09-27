
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { CodingProblem, Difficulty, ProgressData, CodingStats } from '../types';
import { codingApiService } from '../services/codingApiService';
import { CheckCircle, Circle, Filter, Search, RefreshCw, Eye } from 'lucide-react';

const DifficultyBadge: React.FC<{ difficulty: Difficulty }> = ({ difficulty }) => {
  const colors = {
    [Difficulty.Easy]: 'bg-green-100 text-green-800',
    [Difficulty.Medium]: 'bg-yellow-100 text-yellow-800',
    [Difficulty.Hard]: 'bg-red-100 text-red-800',
  };
  return <span className={`px-2 py-1 text-xs font-semibold rounded-full ${colors[difficulty]}`}>{difficulty}</span>;
};

const CodingPractice: React.FC = () => {
  const navigate = useNavigate();
  const [problems, setProblems] = useState<CodingProblem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState<ProgressData | null>(null);
  const [stats, setStats] = useState<CodingStats | null>(null);
  const [filters, setFilters] = useState({
    difficulty: 'all',
    solved: 'all',
    search: ''
  });
  const [showFilters, setShowFilters] = useState(false);

  // Mock user ID - in real app, this would come from auth context
  const userId = 'user123';

  useEffect(() => {
    loadData();
  }, [filters]);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const [problemsData, progressData, statsData] = await Promise.all([
        codingApiService.getProblems({
          difficulty: filters.difficulty !== 'all' ? filters.difficulty : undefined,
          solved: filters.solved !== 'all' ? filters.solved : undefined,
          userId
        }),
        codingApiService.getProgress(userId),
        codingApiService.getStats()
      ]);

      let filteredProblems = problemsData;
      
      // Client-side search filter
      if (filters.search) {
        filteredProblems = problemsData.filter(problem =>
          problem.title.toLowerCase().includes(filters.search.toLowerCase()) ||
          problem.tags.some(tag => tag.toLowerCase().includes(filters.search.toLowerCase()))
        );
      }

      setProblems(filteredProblems);
      setProgress(progressData);
      setStats(statsData);
    } catch (err) {
      setError('Failed to load coding problems. Please try again.');
      console.error('Error loading data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleSolved = async (problemId: number) => {
    try {
      const result = await codingApiService.toggleProblemStatus(problemId, userId);
      
      // Update local state
      setProblems(prev => prev.map(problem => 
        problem.id === problemId 
          ? { ...problem, solved: result.solved }
          : problem
      ));
      
      // Update progress
      if (progress) {
        setProgress(prev => prev ? {
          ...prev,
          coding: result.progress,
          solvedProblems: result.solved 
            ? [...(prev.solvedProblems || []), problemId]
            : (prev.solvedProblems || []).filter(id => id !== problemId)
        } : null);
      }
    } catch (err) {
      setError('Failed to update problem status. Please try again.');
      console.error('Error toggling problem status:', err);
    }
  };

  const handleSeedData = async () => {
    try {
      setLoading(true);
      await codingApiService.seedProblems();
      await loadData();
    } catch (err) {
      setError('Failed to seed data. Please try again.');
      console.error('Error seeding data:', err);
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-md p-6">
        <div className="flex items-center justify-center">
          <RefreshCw className="h-8 w-8 animate-spin text-primary" />
          <span className="ml-2 text-gray-600">Loading problems...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-xl shadow-md p-6">
        <div className="text-center">
          <p className="text-red-600 mb-4">{error}</p>
          <button
            onClick={loadData}
            className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header with Stats */}
      <div className="bg-white rounded-xl shadow-md p-6">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-800">Coding Problems</h2>
            <p className="text-gray-500 mt-1">Sharpen your skills with our curated list of problems.</p>
          </div>
          <button
            onClick={handleSeedData}
            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
          >
            Seed Data
          </button>
        </div>

        {/* Progress Stats */}
        {progress && stats && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div className="bg-blue-50 p-4 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">{progress.coding.solved}</div>
              <div className="text-sm text-blue-800">Solved</div>
            </div>
            <div className="bg-gray-50 p-4 rounded-lg">
              <div className="text-2xl font-bold text-gray-600">{stats.total}</div>
              <div className="text-sm text-gray-800">Total</div>
            </div>
            <div className="bg-green-50 p-4 rounded-lg">
              <div className="text-2xl font-bold text-green-600">{progress.coding.easy}</div>
              <div className="text-sm text-green-800">Easy</div>
            </div>
            <div className="bg-yellow-50 p-4 rounded-lg">
              <div className="text-2xl font-bold text-yellow-600">{progress.coding.medium}</div>
              <div className="text-sm text-yellow-800">Medium</div>
            </div>
          </div>
        )}

        {/* Filters */}
        <div className="flex flex-wrap gap-4 items-center">
          <div className="flex items-center space-x-2">
            <Search className="h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search problems..."
              value={filters.search}
              onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
            />
          </div>
          
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center space-x-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
          >
            <Filter className="h-4 w-4" />
            <span>Filters</span>
          </button>

          {showFilters && (
            <div className="flex space-x-4">
              <select
                value={filters.difficulty}
                onChange={(e) => setFilters(prev => ({ ...prev, difficulty: e.target.value }))}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary"
              >
                <option value="all">All Difficulties</option>
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
              </select>

              <select
                value={filters.solved}
                onChange={(e) => setFilters(prev => ({ ...prev, solved: e.target.value }))}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary"
              >
                <option value="all">All Problems</option>
                <option value="true">Solved</option>
                <option value="false">Unsolved</option>
              </select>
            </div>
          )}
        </div>
      </div>

      {/* Problems Table */}
      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Title</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Difficulty</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tags</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Companies</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {problems.map((problem) => (
                <tr key={problem.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <button
                      onClick={() => handleToggleSolved(problem.id)}
                      className="hover:opacity-75 transition-opacity"
                    >
                      {problem.solved ? (
                        <CheckCircle className="h-5 w-5 text-green-500" />
                      ) : (
                        <Circle className="h-5 w-5 text-gray-300" />
                      )}
                    </button>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div 
                      className="text-sm font-medium text-gray-900 cursor-pointer hover:text-primary"
                      onClick={() => navigate(`/coding/problem/${problem.id}`)}
                    >
                      {problem.title}
                    </div>
                    {problem.description && (
                      <div className="text-xs text-gray-500 mt-1 truncate max-w-xs">
                        {problem.description}
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <DifficultyBadge difficulty={problem.difficulty} />
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    <div className="flex flex-wrap gap-1">
                      {problem.tags.map(tag => (
                        <span key={tag} className="px-2 py-1 text-xs bg-gray-100 text-gray-600 rounded-md">{tag}</span>
                      ))}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    <div className="flex flex-wrap gap-1">
                      {problem.companies?.slice(0, 2).map(company => (
                        <span key={company} className="px-2 py-1 text-xs bg-blue-100 text-blue-600 rounded-md">{company}</span>
                      ))}
                      {problem.companies && problem.companies.length > 2 && (
                        <span className="px-2 py-1 text-xs bg-gray-100 text-gray-600 rounded-md">+{problem.companies.length - 2}</span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <button 
                      onClick={() => navigate(`/coding/problem/${problem.id}`)}
                      className="flex items-center space-x-1 text-primary hover:text-blue-700"
                    >
                      <Eye className="h-4 w-4" />
                      <span>View Details</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        {problems.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            No problems found matching your criteria.
          </div>
        )}
      </div>
    </div>
  );
};

export default CodingPractice;
