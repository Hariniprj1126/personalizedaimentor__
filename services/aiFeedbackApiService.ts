const API_BASE_URL = 'http://localhost:5004/api/ai-feedback';

export interface UserProgress {
  userId: string;
  codingProgress: {
    solved: number;
    total: number;
    easy: number;
    medium: number;
    hard: number;
    solvedProblems: number[];
    lastSolved?: string;
    streak: number;
  };
  mentorInteractions: {
    totalChats: number;
    totalSessions: number;
    categories: string[];
    recentTopics: string[];
  };
  learningPatterns: {
    preferredDifficulty?: string;
    strongAreas: string[];
    weakAreas: string[];
    learningSpeed: 'slow' | 'medium' | 'fast';
    consistency: number;
  };
  goals: {
    targetCompanies: string[];
    targetRole: string;
    timelineWeeks: number;
    dailyTargetProblems: number;
  };
  lastFeedbackGenerated?: string;
  updatedAt: string;
}

export interface AIFeedback {
  overallScore: number;
  strengths: string[];
  improvements: string[];
  recommendations: string[];
  motivationalMessage: string;
  nextSteps: string[];
  focusAreas: string[];
  estimatedTimeToGoal: string;
}

export interface AIFeedbackHistory {
  _id?: string;
  userId: string;
  feedbackData: AIFeedback;
  generatedAt: string;
  userProgress: UserProgress;
}

export interface FeedbackAnalytics {
  userProgress: UserProgress;
  feedbackGenerated: number;
  lastFeedback?: {
    feedbackData: {
      overallScore: number;
    };
    generatedAt: string;
  };
  consistencyScore: number;
  progressTrend: string;
}

class AiFeedbackApiService {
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

  // Get personalized AI feedback
  async getPersonalizedFeedback(userId: string): Promise<{
    success: boolean;
    feedback: AIFeedback;
    generatedAt: string;
    userProgress: {
      codingProgress: UserProgress['codingProgress'];
      mentorInteractions: UserProgress['mentorInteractions'];
      learningPatterns: UserProgress['learningPatterns'];
    };
  }> {
    return this.request<{
      success: boolean;
      feedback: AIFeedback;
      generatedAt: string;
      userProgress: {
        codingProgress: UserProgress['codingProgress'];
        mentorInteractions: UserProgress['mentorInteractions'];
        learningPatterns: UserProgress['learningPatterns'];
      };
    }>(`/personalized/${userId}`);
  }

  // Update user goals
  async updateGoals(
    userId: string,
    goals: {
      targetRole?: string;
      timelineWeeks?: number;
      dailyTargetProblems?: number;
      targetCompanies?: string[];
    }
  ): Promise<{
    success: boolean;
    message: string;
    goals: UserProgress['goals'];
  }> {
    return this.request<{
      success: boolean;
      message: string;
      goals: UserProgress['goals'];
    }>(`/update-goals/${userId}`, {
      method: 'POST',
      body: JSON.stringify(goals),
    });
  }

  // Get feedback history
  async getFeedbackHistory(
    userId: string,
    limit: number = 10
  ): Promise<{
    success: boolean;
    history: AIFeedbackHistory[];
  }> {
    return this.request<{
      success: boolean;
      history: AIFeedbackHistory[];
    }>(`/history/${userId}?limit=${limit}`);
  }

  // Get user progress analytics
  async getAnalytics(userId: string): Promise<{
    success: boolean;
    analytics: FeedbackAnalytics;
  }> {
    return this.request<{
      success: boolean;
      analytics: FeedbackAnalytics;
    }>(`/analytics/${userId}`);
  }
}

export const aiFeedbackApiService = new AiFeedbackApiService();
