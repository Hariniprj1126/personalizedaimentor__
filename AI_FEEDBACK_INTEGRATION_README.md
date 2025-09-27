# AI Feedback Backend Integration

This guide will help you set up and run the AI Feedback backend for the AI Placement Mentor application.

## Prerequisites

- Node.js (v14 or higher)
- MongoDB (running on localhost:27017)
- Google Gemini API Key

## Setup Instructions

### 1. Install Dependencies

Copy the `ai-feedback-backend-package.json` to `package.json` in your project root:

```bash
cp ai-feedback-backend-package.json package.json
npm install
```

### 2. Set Environment Variables

**For Windows PowerShell:**
```powershell
$env:GEMINI_API_KEY="your_actual_gemini_api_key_here"
```

**For Windows Command Prompt:**
```cmd
set GEMINI_API_KEY=your_actual_gemini_api_key_here
```

**For Linux/Mac:**
```bash
export GEMINI_API_KEY="your_actual_gemini_api_key_here"
```

### 3. Get Your Gemini API Key

1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Sign in with your Google account
3. Click "Create API Key"
4. Copy the generated key
5. Use it in the environment variable command above

### 4. Start MongoDB

Make sure MongoDB is running on your system:

**Windows:**
```cmd
net start MongoDB
```

**Linux/Mac:**
```bash
sudo systemctl start mongod
```

### 5. Start the AI Feedback Backend

```bash
node ai-feedback-backend-setup.js
```

You should see output like:
```
AI Feedback Backend running on http://localhost:5004

Available endpoints:
GET    /api/ai-feedback/personalized/:userId - Get personalized AI feedback
POST   /api/ai-feedback/update-goals/:userId - Update user goals
GET    /api/ai-feedback/history/:userId - Get feedback history
GET    /api/ai-feedback/analytics/:userId - Get progress analytics

IMPORTANT: Set GEMINI_API_KEY environment variable
Install: npm install @google/generative-ai express mongoose cors
```

## API Endpoints

### Get Personalized AI Feedback
- **URL:** `GET /api/ai-feedback/personalized/:userId`
- **Description:** Generates personalized AI feedback based on user progress
- **Response:** JSON with feedback data including overall score, strengths, improvements, recommendations, etc.

### Update User Goals
- **URL:** `POST /api/ai-feedback/update-goals/:userId`
- **Description:** Updates user goals and preferences
- **Body:** JSON with targetRole, timelineWeeks, dailyTargetProblems, targetCompanies

### Get Feedback History
- **URL:** `GET /api/ai-feedback/history/:userId?limit=10`
- **Description:** Retrieves user's feedback history
- **Query Parameters:** limit (optional, default: 10)

### Get Progress Analytics
- **URL:** `GET /api/ai-feedback/analytics/:userId`
- **Description:** Gets comprehensive analytics about user progress
- **Response:** JSON with user progress, feedback count, consistency score, etc.

## Integration with Frontend

The frontend has been updated to use this backend:

1. **API Service:** `services/aiFeedbackApiService.ts` - Handles all API calls
2. **Dashboard:** Updated to display structured AI feedback with:
   - Overall progress score
   - Strengths and improvements
   - Actionable recommendations
   - Next steps
   - Focus areas
   - Motivational messages

## Features

- **Personalized Feedback:** AI-generated feedback based on coding progress, mentor interactions, and learning patterns
- **Progress Tracking:** Comprehensive analytics and consistency scoring
- **Goal Management:** Set and track career goals and timelines
- **History Tracking:** Keep track of all generated feedback over time
- **Real-time Integration:** Fetches data from coding practice and AI mentor backends

## Troubleshooting

### Common Issues

1. **"Failed to generate personalized feedback"**
   - Check if GEMINI_API_KEY is set correctly
   - Verify MongoDB is running
   - Ensure the API key is valid

2. **"MongoDB connection failed"**
   - Make sure MongoDB is running on localhost:27017
   - Check if the database "placementmentor" exists

3. **"Port 5004 already in use"**
   - Kill the process using port 5004: `netstat -ano | findstr :5004`
   - Or change the port in the backend file

### Testing the Integration

1. Start the AI Feedback backend
2. Open your frontend application
3. Navigate to the Dashboard
4. You should see the new AI feedback section with structured data
5. Click "Refresh Feedback" to generate new feedback

## Dependencies

- **express:** Web framework
- **mongoose:** MongoDB object modeling
- **cors:** Cross-origin resource sharing
- **@google/generative-ai:** Google's Gemini AI integration

## Port Configuration

- **AI Feedback Backend:** Port 5004
- **Coding Practice Backend:** Port 5000
- **AI Mentor Backend:** Port 5003
- **Resume Builder Backend:** Port 5001

Make sure all backends are running for full functionality.
