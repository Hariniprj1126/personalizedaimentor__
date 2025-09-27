const API_BASE_URL = 'http://localhost:5003/api/mentor';

export interface ChatMessage {
  _id?: string;
  sessionId: string;
  userId: string;
  message: string;
  response: string;
  timestamp: string;
  category: 'algorithm' | 'data-structure' | 'problem-solving' | 'general';
  difficulty: 'Easy' | 'Medium' | 'Hard';
  tags?: string[];
}

export interface ChatSession {
  _id?: string;
  sessionId: string;
  userId: string;
  title: string;
  createdAt: string;
  lastMessageAt: string;
  messageCount: number;
  isActive: boolean;
}

export interface MentorFeedback {
  _id?: string;
  userId: string;
  messageId: string;
  rating: number;
  helpful?: boolean;
  feedback?: string;
  timestamp: string;
}

export interface MentorAnalytics {
  totalChats: number;
  totalSessions: number;
  categoryStats: Array<{
    _id: string;
    count: number;
  }>;
  recentActivity: ChatMessage[];
}

export interface MentorSuggestions {
  suggestions: string[];
  recentTopics: string[];
  recommendedPatterns: string[];
}

class AiMentorApiService {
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

  // Start new chat session
  async startSession(userId: string): Promise<{ success: boolean; sessionId: string; message: string }> {
    return this.request<{ success: boolean; sessionId: string; message: string }>('/start-session', {
      method: 'POST',
      body: JSON.stringify({ userId }),
    });
  }

  // Send message to AI mentor
  async sendMessage(sessionId: string, userId: string, message: string): Promise<{
    success: boolean;
    messageId: string;
    response: string;
    category: string;
    sessionInfo: {
      messageCount: number;
      title: string;
    };
  }> {
    return this.request<{
      success: boolean;
      messageId: string;
      response: string;
      category: string;
      sessionInfo: {
        messageCount: number;
        title: string;
      };
    }>('/chat', {
      method: 'POST',
      body: JSON.stringify({ sessionId, userId, message }),
    });
  }

  // Get chat history for a session
  async getChatHistory(sessionId: string, userId: string): Promise<{
    success: boolean;
    session: ChatSession;
    messages: ChatMessage[];
  }> {
    return this.request<{
      success: boolean;
      session: ChatSession;
      messages: ChatMessage[];
    }>(`/history/${sessionId}?userId=${userId}`);
  }

  // Get all chat sessions for a user
  async getUserSessions(userId: string): Promise<{
    success: boolean;
    sessions: ChatSession[];
  }> {
    return this.request<{
      success: boolean;
      sessions: ChatSession[];
    }>(`/sessions/${userId}`);
  }

  // Submit feedback for AI response
  async submitFeedback(
    userId: string,
    messageId: string,
    rating: number,
    helpful?: boolean,
    feedback?: string
  ): Promise<{ success: boolean; message: string }> {
    return this.request<{ success: boolean; message: string }>('/feedback', {
      method: 'POST',
      body: JSON.stringify({ userId, messageId, rating, helpful, feedback }),
    });
  }

  // Get personalized suggestions
  async getSuggestions(userId: string): Promise<MentorSuggestions> {
    return this.request<MentorSuggestions>(`/suggestions/${userId}`);
  }

  // Delete chat session
  async deleteSession(sessionId: string, userId: string): Promise<{ success: boolean; message: string }> {
    return this.request<{ success: boolean; message: string }>(`/sessions/${sessionId}`, {
      method: 'DELETE',
      body: JSON.stringify({ userId }),
    });
  }

  // Get mentor analytics
  async getAnalytics(userId: string): Promise<{
    success: boolean;
    analytics: MentorAnalytics;
  }> {
    return this.request<{
      success: boolean;
      analytics: MentorAnalytics;
    }>(`/analytics/${userId}`);
  }
}

export const aiMentorApiService = new AiMentorApiService();
