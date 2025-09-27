# Coding Practice Backend Integration

This document explains how to integrate the coding practice backend with your AI Placement Mentor frontend.

## Backend Setup

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (running locally on port 27017)

### Installation

1. **Install backend dependencies:**
   ```bash
   # Copy the backend package.json
   cp backend-package.json package.json
   
   # Install dependencies
   npm install
   ```

2. **Start MongoDB:**
   ```bash
   # Make sure MongoDB is running on localhost:27017
   mongod
   ```

3. **Start the backend server:**
   ```bash
   # Start the backend
   npm start
   
   # Or for development with auto-restart
   npm run dev
   ```

The backend will start on `http://localhost:5000`

### Backend Features

- **MongoDB Integration**: Stores coding problems and user progress
- **RESTful API**: Full CRUD operations for coding problems
- **User Progress Tracking**: Tracks solved problems per user
- **Filtering & Search**: Filter problems by difficulty, tags, solved status
- **Statistics**: Get coding statistics and progress data

## Frontend Integration

### New Components Added

1. **CodingApiService** (`services/codingApiService.ts`)
   - Handles all API calls to the backend
   - Type-safe interfaces for all data structures
   - Error handling and request management

2. **Enhanced CodingPractice** (`pages/CodingPractice.tsx`)
   - Real-time data fetching from backend
   - Advanced filtering and search functionality
   - Progress statistics display
   - Toggle solved status for problems
   - Navigation to problem details

3. **ProblemDetail** (`pages/ProblemDetail.tsx`)
   - Full problem description and examples
   - Multi-language code editor (JavaScript, Python, Java, C++)
   - Code execution simulation
   - Problem solving interface
   - Mark as solved functionality

4. **Updated Dashboard** (`pages/Dashboard.tsx`)
   - Real-time coding progress display
   - Enhanced statistics with completion percentages
   - Fallback to mock data if backend unavailable

### API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/coding/problems` | Get all problems (with filters) |
| GET | `/api/coding/problems/:id` | Get specific problem |
| POST | `/api/coding/problems/:id/toggle` | Toggle solved status |
| GET | `/api/coding/progress/:userId` | Get user progress |
| GET | `/api/coding/stats` | Get problem statistics |
| POST | `/api/coding/problems` | Create new problem |
| POST | `/api/coding/seed` | Seed sample problems |

### Data Models

#### CodingProblem
```typescript
{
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
  starterCode?: {
    javascript: string;
    python: string;
    java: string;
    cpp: string;
  };
  hints?: string[];
  companies?: string[];
  category?: string;
}
```

#### ProgressData
```typescript
{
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
```

## Usage

### 1. Start the Backend
```bash
cd your-project-directory
npm start
```

### 2. Seed Sample Data
Visit `http://localhost:5000/api/coding/seed` or click the "Seed Data" button in the frontend.

### 3. Use the Frontend
- Navigate to the Coding Practice section
- Browse problems with filtering and search
- Click on problems to view details and solve them
- Track your progress on the Dashboard

## Features

### Problem Management
- **7 Sample Problems**: Pre-loaded with different difficulties
- **Multi-language Support**: JavaScript, Python, Java, C++
- **Rich Problem Data**: Descriptions, constraints, examples, hints
- **Company Tags**: Shows which companies ask similar problems

### Progress Tracking
- **Real-time Updates**: Progress updates immediately
- **Difficulty Breakdown**: Track progress by difficulty level
- **Completion Percentage**: Visual progress indicators
- **User-specific Data**: Each user has their own progress

### Advanced Features
- **Search & Filter**: Find problems by title, tags, difficulty
- **Code Editor**: Multi-language code editor with syntax highlighting
- **Problem Details**: Comprehensive problem information
- **Statistics Dashboard**: Visual progress tracking

## Troubleshooting

### Backend Issues
- **MongoDB Connection**: Ensure MongoDB is running on port 27017
- **Port Conflicts**: Backend runs on port 5000 by default
- **CORS Issues**: Backend includes CORS middleware for frontend access

### Frontend Issues
- **API Errors**: Check browser console for network errors
- **Mock Data Fallback**: Frontend falls back to mock data if backend unavailable
- **Routing**: Ensure React Router is properly configured

### Development
- **Hot Reload**: Use `npm run dev` for backend development
- **Database Reset**: Delete MongoDB database to start fresh
- **API Testing**: Use tools like Postman to test API endpoints

## Next Steps

1. **Authentication**: Add user authentication system
2. **Code Execution**: Integrate with code execution service (Judge0, etc.)
3. **Test Cases**: Add automated test case validation
4. **Submissions**: Track submission history and performance
5. **Leaderboards**: Add competitive features
6. **More Problems**: Expand problem database
7. **Categories**: Add problem categorization system

## Support

For issues or questions:
1. Check the browser console for errors
2. Verify backend is running and accessible
3. Check MongoDB connection
4. Review API endpoint responses
