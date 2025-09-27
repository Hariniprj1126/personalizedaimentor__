# AI Mentor Backend Integration

This document explains how to integrate the AI mentor backend with your AI Placement Mentor frontend.

## Backend Setup

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (running locally on port 27017)
- Google Gemini API key

### Installation

1. **Install backend dependencies:**
   ```bash
   # Copy the AI mentor backend package.json
   cp ai-mentor-backend-package.json package.json
   
   # Install dependencies
   npm install
   ```

2. **Set up environment variables:**
   ```bash
   # Set your Gemini API key
   export GEMINI_API_KEY="your_gemini_api_key_here"
   
   # Or create a .env file
   echo "GEMINI_API_KEY=your_gemini_api_key_here" > .env
   ```

3. **Start MongoDB:**
   ```bash
   # Make sure MongoDB is running on localhost:27017
   mongod
   ```

4. **Start the AI mentor backend server:**
   ```bash
   # Start the backend
   npm start
   
   # Or for development with auto-restart
   npm run dev
   ```

The AI mentor backend will start on `http://localhost:5002`

### Backend Features

- **AI-Powered Chat**: Uses Google Gemini AI for intelligent responses
- **Session Management**: Track multiple chat sessions per user
- **Category Detection**: Automatically categorizes questions (algorithm, data-structure, etc.)
- **Feedback System**: Users can rate and provide feedback on AI responses
- **Analytics**: Track usage patterns and provide insights
- **Personalized Suggestions**: AI-generated study recommendations

## Frontend Integration

### New Components Added

1. **AiMentorApiService** (`services/aiMentorApiService.ts`)
   - Handles all API calls to the AI mentor backend
   - Type-safe interfaces for all data structures
   - Session management and chat functionality
   - Feedback submission and analytics

2. **AIMentor Component** (`pages/AIMentor.tsx`)
   - Full-featured chat interface
   - Session management with sidebar
   - Real-time messaging with AI
   - Feedback system with thumbs up/down
   - Category and difficulty tagging
   - Personalized suggestions panel

3. **Enhanced Dashboard** (`pages/Dashboard.tsx`)
   - AI mentor analytics integration
   - Chat statistics and category distribution
   - Personalized suggestions display
   - Recent activity tracking

4. **Updated Types** (`types.ts`)
   - Extended interfaces for AI mentor data structures
   - Chat messages, sessions, and analytics types
   - Feedback and suggestions interfaces

### API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/mentor/start-session` | Start new chat session |
| POST | `/api/mentor/chat` | Send message to AI mentor |
| GET | `/api/mentor/history/:sessionId` | Get chat history for session |
| GET | `/api/mentor/sessions/:userId` | Get all user sessions |
| POST | `/api/mentor/feedback` | Submit feedback for AI response |
| GET | `/api/mentor/suggestions/:userId` | Get personalized suggestions |
| DELETE | `/api/mentor/sessions/:sessionId` | Delete chat session |
| GET | `/api/mentor/analytics/:userId` | Get mentor usage analytics |

### Data Models

#### ChatMessage
```typescript
{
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
```

#### ChatSession
```typescript
{
  _id?: string;
  sessionId: string;
  userId: string;
  title: string;
  createdAt: string;
  lastMessageAt: string;
  messageCount: number;
  isActive: boolean;
}
```

#### MentorAnalytics
```typescript
{
  totalChats: number;
  totalSessions: number;
  categoryStats: Array<{
    _id: string;
    count: number;
  }>;
  recentActivity: ChatMessage[];
}
```

## Usage

### 1. Start the AI Mentor Backend
```bash
cd your-project-directory
node ai-mentor-backend-setup.js
```

### 2. Use the Frontend
- Navigate to the AI Mentor section from the sidebar
- Start a new chat session
- Ask questions about algorithms, data structures, or problem-solving
- View analytics and suggestions on the dashboard

## Features

### AI-Powered Chat
- **Intelligent Responses**: Uses Google Gemini AI for contextual answers
- **No Code Solutions**: Focuses on algorithmic thinking, not direct code
- **Category Detection**: Automatically categorizes questions
- **Difficulty Assessment**: Identifies problem difficulty levels
- **Pattern Recognition**: Suggests relevant algorithmic patterns

### Session Management
- **Multiple Sessions**: Create and manage multiple chat sessions
- **Session History**: View and continue previous conversations
- **Auto-titling**: Sessions are automatically titled based on first message
- **Session Analytics**: Track message counts and activity

### Feedback System
- **Rating System**: Rate AI responses from 1-5 stars
- **Helpfulness Tracking**: Mark responses as helpful or not helpful
- **Feedback Collection**: Optional text feedback for improvement
- **Analytics Integration**: Feedback data used for personalization

### Analytics & Insights
- **Usage Statistics**: Track total chats and sessions
- **Category Distribution**: See which topics you ask about most
- **Recent Activity**: View your latest conversations
- **Personalized Suggestions**: AI-generated study recommendations

### Smart Categorization
- **Automatic Detection**: Questions are categorized automatically
- **Pattern Matching**: Identifies relevant algorithmic patterns
- **Context Awareness**: Provides category-specific guidance
- **Tag System**: Tags responses with relevant concepts

## Advanced Features

### AI Prompt Engineering
- **Structured Prompts**: Carefully crafted prompts for educational responses
- **No Code Policy**: Strict rules against providing complete solutions
- **Step-by-Step Guidance**: Breaks down problems into manageable steps
- **Complexity Analysis**: Explains time and space complexity
- **Edge Case Hints**: Suggests important edge cases to consider

### Knowledge Base Integration
- **Algorithm Patterns**: Built-in knowledge of common patterns
- **Data Structure Guidance**: Context-aware data structure suggestions
- **Problem-Solving Methodology**: Structured approach to problem solving
- **Best Practices**: Industry-standard coding practices and patterns

### Personalization
- **Learning Patterns**: Tracks user's learning preferences
- **Topic Recommendations**: Suggests areas for improvement
- **Difficulty Progression**: Adapts to user's skill level
- **Custom Suggestions**: Personalized study recommendations

## Troubleshooting

### Backend Issues
- **MongoDB Connection**: Ensure MongoDB is running on port 27017
- **Port Conflicts**: AI mentor backend runs on port 5002 by default
- **API Key**: Verify GEMINI_API_KEY environment variable is set
- **Dependencies**: Ensure all npm packages are installed

### Frontend Issues
- **API Errors**: Check browser console for network errors
- **Session Management**: Verify session IDs are properly handled
- **Real-time Updates**: Check WebSocket connections if implemented
- **Data Loading**: Verify API endpoints are accessible

### AI Issues
- **Response Quality**: Check Gemini API key and quota
- **Timeout Errors**: Increase timeout settings for long responses
- **Rate Limiting**: Implement proper rate limiting for API calls
- **Error Handling**: Ensure graceful fallbacks for AI failures

## Development

### Hot Reload
- Use `npm run dev` for backend development with auto-restart
- Frontend hot reload should work with your existing setup

### Database Management
- **Reset Database**: Delete MongoDB database to start fresh
- **Seed Data**: Add sample conversations for testing
- **Backup**: Regular database backups for production

### API Testing
- Use tools like Postman or Insomnia to test API endpoints
- Test all CRUD operations for sessions and messages
- Verify AI responses are properly formatted

## File Structure

```
backend/
├── ai-mentor-backend-setup.js     # Main backend server
├── ai-mentor-backend-package.json # Backend dependencies
└── .env                          # Environment variables

frontend/
├── services/
│   └── aiMentorApiService.ts     # API service
├── pages/
│   ├── AIMentor.tsx              # Main chat component
│   └── Dashboard.tsx             # Updated with analytics
├── components/
│   └── Sidebar.tsx               # Updated with AI mentor link
└── types.ts                      # Type definitions
```

## Next Steps

1. **Authentication**: Add user authentication system
2. **Real-time Chat**: Implement WebSocket for real-time messaging
3. **Voice Input**: Add speech-to-text for voice questions
4. **Code Analysis**: Add code review and analysis features
5. **Study Plans**: Create personalized study roadmaps
6. **Progress Tracking**: Track learning progress over time
7. **Community Features**: Add sharing and collaboration features
8. **Mobile App**: Create mobile application for on-the-go learning

## Support

For issues or questions:
1. Check the browser console for errors
2. Verify backend is running and accessible
3. Check MongoDB connection
4. Review API endpoint responses
5. Verify Gemini API key and quota
6. Check environment variables
7. Review server logs for detailed error information
