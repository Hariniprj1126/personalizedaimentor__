const API_BASE_URL = 'http://localhost:5000/api/coding';

export interface CodingProblem {
  id: number;
  title: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  tags: string[];
  solved: boolean;
  description?: string;
  constraints?: string;
  examples?: Array<{
    input: string;
    output: string;
    explanation: string;
  }>;
  testCases?: Array<{
    input: string;
    expectedOutput: string;
    hidden: boolean;
  }>;
  starterCode?: {
    javascript: string;
    python: string;
    java: string;
    cpp: string;
  };
  solution?: string;
  hints?: string[];
  companies?: string[];
  category?: string;
  createdAt?: string;
}

export interface ProgressData {
  userId: string;
  coding: {
    solved: number;
    total: number;
    easy: number;
    medium: number;
    hard: number;
  };
  solvedProblems: number[];
  lastSolved?: string;
  updatedAt: string;
}

export interface CodingStats {
  total: number;
  easy: number;
  medium: number;
  hard: number;
}

class CodingApiService {
  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = `${API_BASE_URL}${endpoint}`;
    const response = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    });

    if (!response.ok) {
      throw new Error(`API request failed: ${response.status} ${response.statusText}`);
    }

    return response.json();
  }

  // Get all coding problems with optional filters
  async getProblems(filters?: {
    difficulty?: string;
    tags?: string;
    solved?: string;
    userId?: string;
  }): Promise<CodingProblem[]> {
    const params = new URLSearchParams();
    if (filters?.difficulty) params.append('difficulty', filters.difficulty);
    if (filters?.tags) params.append('tags', filters.tags);
    if (filters?.solved) params.append('solved', filters.solved);
    if (filters?.userId) params.append('userId', filters.userId);

    const queryString = params.toString();
    const endpoint = queryString ? `/problems?${queryString}` : '/problems';
    
    return this.request<CodingProblem[]>(endpoint);
  }

  // Get specific problem by ID
  async getProblem(id: number, userId?: string): Promise<CodingProblem> {
    const params = new URLSearchParams();
    if (userId) params.append('userId', userId);
    
    const queryString = params.toString();
    const endpoint = queryString ? `/problems/${id}?${queryString}` : `/problems/${id}`;
    
    return this.request<CodingProblem>(endpoint);
  }

  // Toggle problem solved status
  async toggleProblemStatus(problemId: number, userId: string): Promise<{
    solved: boolean;
    progress: ProgressData['coding'];
  }> {
    return this.request<{
      solved: boolean;
      progress: ProgressData['coding'];
    }>(`/problems/${problemId}/toggle`, {
      method: 'POST',
      body: JSON.stringify({ userId }),
    });
  }

  // Get user's coding progress
  async getProgress(userId: string): Promise<ProgressData> {
    return this.request<ProgressData>(`/progress/${userId}`);
  }

  // Get coding statistics
  async getStats(): Promise<CodingStats> {
    return this.request<CodingStats>('/stats');
  }

  // Seed sample problems (for development)
  async seedProblems(): Promise<{ message: string; count: number }> {
    return this.request<{ message: string; count: number }>('/seed', {
      method: 'POST',
    });
  }

  // Create new problem (admin)
  async createProblem(problem: Omit<CodingProblem, 'id' | 'createdAt'>): Promise<CodingProblem> {
    return this.request<CodingProblem>('/problems', {
      method: 'POST',
      body: JSON.stringify(problem),
    });
  }
}

export const codingApiService = new CodingApiService();
