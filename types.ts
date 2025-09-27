
export interface User {
  name: string;
  avatarUrl: string;
}

export enum Difficulty {
  Easy = 'Easy',
  Medium = 'Medium',
  Hard = 'Hard',
}

export interface CodingProblem {
  id: number;
  title: string;
  difficulty: Difficulty;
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

export interface AptitudeQuestion {
  id: number;
  question: string;
  options: string[];
  correctAnswer: string;
}

export interface InterviewQuestion {
  id: number;
  category: 'HR' | 'Technical';
  question: string;
}

export interface InterviewFeedback {
  strengths: string[];
  improvements: string[];
  sampleAnswer: string;
}

export interface ProgressData {
  userId?: string;
  coding: {
    solved: number;
    total: number;
    easy: number;
    medium: number;
    hard: number;
  };
  solvedProblems?: number[];
  lastSolved?: string;
  updatedAt?: string;
  aptitude?: {
    lastScore: number;
    averageScore: number;
    testsTaken: number;
  };
  interviews?: {
    completed: number;
  };
}

export interface CodingStats {
  total: number;
  easy: number;
  medium: number;
  hard: number;
}

// Resume Types
export interface PersonalInfo {
  fullName: string;
  email: string;
  phone?: string;
  address?: string;
  linkedin?: string;
  github?: string;
  portfolio?: string;
  profilePhoto?: string;
  summary?: string;
}

export interface Education {
  school?: string;
  degree?: string;
  field?: string;
  year?: string;
  gpa?: string;
  honors?: string;
  location?: string;
  startDate?: string;
  endDate?: string;
}

export interface Project {
  title?: string;
  description?: string;
  technologies?: string[];
  github?: string;
  liveDemo?: string;
  duration?: string;
}

export interface Publication {
  title?: string;
  journal?: string;
  date?: string;
  authors?: string[];
  doi?: string;
}

export interface Certification {
  name?: string;
  issuer?: string;
  date?: string;
  expiryDate?: string;
  credentialId?: string;
  url?: string;
}

export interface Achievement {
  title?: string;
  description?: string;
  date?: string;
  organization?: string;
}

export interface AcademicDetails {
  coursework?: string[];
  projects?: Project[];
  publications?: Publication[];
  certifications?: Certification[];
  achievements?: Achievement[];
}

export interface Experience {
  company?: string;
  role?: string;
  location?: string;
  duration?: string;
  startDate?: string;
  endDate?: string;
  description?: string;
  achievements?: string[];
  technologies?: string[];
}

export interface Language {
  language: string;
  proficiency: 'Beginner' | 'Intermediate' | 'Advanced' | 'Native';
}

export interface Skills {
  technical?: string[];
  languages?: Language[];
  soft?: string[];
}

export interface TemplateCustomizations {
  primaryColor?: string;
  fontSize?: string;
  fontFamily?: string;
}

export interface Templates {
  selectedTemplate?: string;
  customizations?: TemplateCustomizations;
}

export interface Resume {
  _id?: string;
  userId: string;
  personalInfo: PersonalInfo;
  education: Education[];
  academicDetails?: AcademicDetails;
  experience: Experience[];
  skills: Skills;
  templates: Templates;
  createdAt?: string;
  updatedAt?: string;
}

export interface ResumeTemplate {
  id: string;
  name: string;
  preview: string;
  description: string;
}

// AI Mentor Types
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

// AI Feedback Types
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
