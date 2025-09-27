const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const { GoogleGenerativeAI } = require("@google/generative-ai");

// --- Mongoose Schemas ---
const UserProgressSchema = new mongoose.Schema({
  userId: { type: String, required: true, unique: true },
  codingProgress: {
    solved: { type: Number, default: 0 },
    total: { type: Number, default: 0 },
    easy: { type: Number, default: 0 },
    medium: { type: Number, default: 0 },
    hard: { type: Number, default: 0 },
    solvedProblems: [Number],
    lastSolved: Date,
    streak: { type: Number, default: 0 }
  },
  mentorInteractions: {
    totalChats: { type: Number, default: 0 },
    totalSessions: { type: Number, default: 0 },
    categories: [String],
    recentTopics: [String]
  },
  learningPatterns: {
    preferredDifficulty: String,
    strongAreas: [String],
    weakAreas: [String],
    learningSpeed: { type: String, enum: ["slow", "medium", "fast"], default: "medium" },
    consistency: { type: Number, default: 0 } // 0-100 scale
  },
  goals: {
    targetCompanies: [String],
    targetRole: String,
    timelineWeeks: { type: Number, default: 12 },
    dailyTargetProblems: { type: Number, default: 3 }
  },
  lastFeedbackGenerated: Date,
  updatedAt: { type: Date, default: Date.now }
});

const AIFeedbackHistorySchema = new mongoose.Schema({
  userId: { type: String, required: true },
  feedbackData: {
    overallScore: Number,
    strengths: [String],
    improvements: [String],
    recommendations: [String],
    motivationalMessage: String,
    nextSteps: [String],
    focusAreas: [String],
    estimatedTimeToGoal: String
  },
  generatedAt: { type: Date, default: Date.now },
  userProgress: Object // Snapshot of user progress at time of generation
});

// --- Models ---
const UserProgress = mongoose.model("UserProgress", UserProgressSchema);
const AIFeedbackHistory = mongoose.model("AIFeedbackHistory", AIFeedbackHistorySchema);

// --- Express App ---
const app = express();
app.use(cors());
app.use(express.json());

// --- MongoDB Connection ---
mongoose.connect("mongodb://localhost:27017/placementmentor");

// --- Google AI Configuration ---
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "your_gemini_api_key");
const model = genAI.getGenerativeModel({ model: "gemini-pro" });

// --- AI Feedback Generation ---
const generatePersonalizedFeedback = async (userProgress) => {
  const {
    codingProgress,
    mentorInteractions,
    learningPatterns,
    goals
  } = userProgress;

  const completionRate = codingProgress.total > 0 ? 
    Math.round((codingProgress.solved / codingProgress.total) * 100) : 0;

  const prompt = `You are an AI Career Mentor specializing in software engineering placement preparation. 
  Based on the following user data, provide personalized feedback and guidance:

  CODING PROGRESS:
  - Problems Solved: ${codingProgress.solved}/${codingProgress.total} (${completionRate}%)
  - Easy: ${codingProgress.easy}, Medium: ${codingProgress.medium}, Hard: ${codingProgress.hard}
  - Current Streak: ${codingProgress.streak} days
  - Last Activity: ${codingProgress.lastSolved ? new Date(codingProgress.lastSolved).toLocaleDateString() : 'No recent activity'}

  AI MENTOR USAGE:
  - Total Chats: ${mentorInteractions.totalChats}
  - Sessions: ${mentorInteractions.totalSessions}
  - Recent Topics: ${mentorInteractions.recentTopics?.join(', ') || 'None'}

  LEARNING PATTERNS:
  - Strong Areas: ${learningPatterns.strongAreas?.join(', ') || 'Not determined'}
  - Weak Areas: ${learningPatterns.weakAreas?.join(', ') || 'Not determined'}
  - Learning Speed: ${learningPatterns.learningSpeed}
  - Consistency Score: ${learningPatterns.consistency}/100

  GOALS:
  - Target Role: ${goals.targetRole || 'Software Developer'}
  - Timeline: ${goals.timelineWeeks} weeks
  - Daily Target: ${goals.dailyTargetProblems} problems

  REQUIREMENTS:
  1. Calculate an overall progress score (0-100)
  2. Identify 3-4 key strengths based on the data
  3. Highlight 2-3 areas for improvement
  4. Provide 4-5 specific, actionable recommendations
  5. Create a motivational message
  6. Suggest 3-4 next steps
  7. Identify 2-3 focus areas
  8. Estimate realistic time to achieve goals

  Please provide a JSON response with this exact structure:
  {
    "overallScore": number,
    "strengths": [string],
    "improvements": [string], 
    "recommendations": [string],
    "motivationalMessage": string,
    "nextSteps": [string],
    "focusAreas": [string],
    "estimatedTimeToGoal": string
  }

  Make the feedback encouraging yet realistic, specific to their data, and focused on placement preparation.`;

  try {
    const result = await model.generateContent(prompt);
    const responseText = result.response.text();
    
    // Extract JSON from the response
    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    } else {
      // Fallback if AI doesn't return proper JSON
      return generateFallbackFeedback(codingProgress, completionRate);
    }
  } catch (error) {
    console.error("AI feedback generation error:", error);
    return generateFallbackFeedback(codingProgress, completionRate);
  }
};

const generateFallbackFeedback = (codingProgress, completionRate) => {
  return {
    overallScore: Math.min(completionRate + 20, 85),
    strengths: [
      codingProgress.solved > 10 ? "Consistent problem solving practice" : "Getting started with coding practice",
      codingProgress.easy > 5 ? "Strong foundation in easy problems" : "Building fundamental skills",
      "Active engagement with the platform"
    ],
    improvements: [
      completionRate < 30 ? "Increase daily problem solving consistency" : "Focus on harder problem categories",
      "Expand problem-solving techniques and algorithms"
    ],
    recommendations: [
      "Set a daily goal of solving 2-3 problems",
      "Focus on understanding algorithms before coding",
      "Practice explaining solutions to reinforce learning",
      "Join study groups for collaborative learning"
    ],
    motivationalMessage: `You're making progress! With ${codingProgress.solved} problems solved, you're building valuable skills. Keep up the consistent effort and you'll see great results.`,
    nextSteps: [
      "Solve 5 more easy problems this week",
      "Start attempting medium-level problems",
      "Review algorithms for your weak areas"
    ],
    focusAreas: ["Arrays", "String Manipulation", "Basic Algorithms"],
    estimatedTimeToGoal: "6-8 weeks with consistent practice"
  };
};

// --- API Routes ---

// Get personalized AI feedback
app.get("/api/ai-feedback/personalized/:userId", async (req, res) => {
  try {
    const { userId } = req.params;
    
    if (!userId) {
      return res.status(400).json({ error: "User ID is required" });
    }

    // Fetch user progress from various sources
    let userProgress = await UserProgress.findOne({ userId });
    
    if (!userProgress) {
      // Create initial user progress if doesn't exist
      userProgress = new UserProgress({ 
        userId,
        codingProgress: {
          solved: 0,
          total: 50, // Default total problems
          easy: 0,
          medium: 0,
          hard: 0,
          solvedProblems: [],
          streak: 0
        },
        mentorInteractions: {
          totalChats: 0,
          totalSessions: 0,
          categories: [],
          recentTopics: []
        },
        learningPatterns: {
          strongAreas: [],
          weakAreas: [],
          learningSpeed: "medium",
          consistency: 0
        },
        goals: {
          targetRole: "Software Developer",
          timelineWeeks: 12,
          dailyTargetProblems: 3
        }
      });
      await userProgress.save();
    }

    // Fetch real-time data and update user progress
    try {
      // Get coding progress
      const codingResponse = await fetch(`http://localhost:5000/api/coding/progress/${userId}`);
      if (codingResponse.ok) {
        const codingData = await codingResponse.json();
        userProgress.codingProgress = {
          ...userProgress.codingProgress,
          ...codingData.coding,
          solvedProblems: codingData.solvedProblems || [],
          lastSolved: codingData.lastSolved,
          streak: codingData.streak || 0
        };
      }

      // Get mentor analytics
      const mentorResponse = await fetch(`http://localhost:5003/api/mentor/analytics/${userId}`);
      if (mentorResponse.ok) {
        const mentorData = await mentorResponse.json();
        userProgress.mentorInteractions = {
          totalChats: mentorData.analytics?.totalChats || 0,
          totalSessions: mentorData.analytics?.totalSessions || 0,
          categories: mentorData.analytics?.categoryStats?.map((s) => s._id) || [],
          recentTopics: mentorData.analytics?.recentActivity?.map((a) => a.category) || []
        };
      }
    } catch (fetchError) {
      console.log("Using cached data due to fetch error:", fetchError);
    }

    // Calculate learning patterns
    const totalProblems = userProgress.codingProgress.solved;
    userProgress.learningPatterns.consistency = totalProblems > 0 ? 
      Math.min(Math.round((totalProblems / userProgress.goals.dailyTargetProblems) * 10), 100) : 0;

    // Determine strong and weak areas
    if (userProgress.codingProgress.easy > userProgress.codingProgress.medium) {
      userProgress.learningPatterns.strongAreas = ["Basic Problem Solving", "Arrays", "String Manipulation"];
      userProgress.learningPatterns.weakAreas = ["Advanced Algorithms", "Dynamic Programming"];
    } else {
      userProgress.learningPatterns.strongAreas = ["Algorithmic Thinking", "Complex Problem Solving"];
      userProgress.learningPatterns.weakAreas = ["Consistency", "Easy Problem Mastery"];
    }

    userProgress.updatedAt = new Date();
    await userProgress.save();

    // Generate AI feedback
    const feedback = await generatePersonalizedFeedback(userProgress);

    // Save feedback history
    await AIFeedbackHistory.create({
      userId,
      feedbackData: feedback,
      userProgress: userProgress.toObject()
    });

    userProgress.lastFeedbackGenerated = new Date();
    await userProgress.save();

    res.json({
      success: true,
      feedback,
      generatedAt: new Date(),
      userProgress: {
        codingProgress: userProgress.codingProgress,
        mentorInteractions: userProgress.mentorInteractions,
        learningPatterns: userProgress.learningPatterns
      }
    });

  } catch (error) {
    console.error("Personalized feedback error:", error);
    res.status(500).json({ 
      error: "Failed to generate personalized feedback",
      fallback: generateFallbackFeedback({ solved: 0, total: 50, easy: 0, medium: 0, hard: 0 }, 0)
    });
  }
});

// Update user goals
app.post("/api/ai-feedback/update-goals/:userId", async (req, res) => {
  try {
    const { userId } = req.params;
    const { targetRole, timelineWeeks, dailyTargetProblems, targetCompanies } = req.body;

    let userProgress = await UserProgress.findOne({ userId });
    
    if (!userProgress) {
      userProgress = new UserProgress({ userId });
    }

    userProgress.goals = {
      targetRole: targetRole || userProgress.goals.targetRole,
      timelineWeeks: timelineWeeks || userProgress.goals.timelineWeeks,
      dailyTargetProblems: dailyTargetProblems || userProgress.goals.dailyTargetProblems,
      targetCompanies: targetCompanies || userProgress.goals.targetCompanies || []
    };

    userProgress.updatedAt = new Date();
    await userProgress.save();

    res.json({
      success: true,
      message: "Goals updated successfully",
      goals: userProgress.goals
    });

  } catch (error) {
    console.error("Update goals error:", error);
    res.status(500).json({ error: "Failed to update goals" });
  }
});

// Get feedback history
app.get("/api/ai-feedback/history/:userId", async (req, res) => {
  try {
    const { userId } = req.params;
    const { limit = 10 } = req.query;

    const feedbackHistory = await AIFeedbackHistory.find({ userId })
      .sort({ generatedAt: -1 })
      .limit(parseInt(limit))
      .select("feedbackData generatedAt");

    res.json({
      success: true,
      history: feedbackHistory
    });

  } catch (error) {
    console.error("Get feedback history error:", error);
    res.status(500).json({ error: "Failed to fetch feedback history" });
  }
});

// Get user progress analytics
app.get("/api/ai-feedback/analytics/:userId", async (req, res) => {
  try {
    const { userId } = req.params;

    const userProgress = await UserProgress.findOne({ userId });
    
    if (!userProgress) {
      return res.status(404).json({ error: "User progress not found" });
    }

    const feedbackCount = await AIFeedbackHistory.countDocuments({ userId });
    const recentFeedback = await AIFeedbackHistory.findOne({ userId })
      .sort({ generatedAt: -1 })
      .select("feedbackData.overallScore generatedAt");

    res.json({
      success: true,
      analytics: {
        userProgress,
        feedbackGenerated: feedbackCount,
        lastFeedback: recentFeedback,
        consistencyScore: userProgress.learningPatterns.consistency,
        progressTrend: userProgress.codingProgress.solved > 0 ? "improving" : "starting"
      }
    });

  } catch (error) {
    console.error("Get analytics error:", error);
    res.status(500).json({ error: "Failed to fetch analytics" });
  }
});

// --- Start Server ---
const PORT = process.env.PORT || 5004;
app.listen(PORT, () => {
  console.log(`AI Feedback Backend running on http://localhost:${PORT}`);
  console.log("\nAvailable endpoints:");
  console.log("GET    /api/ai-feedback/personalized/:userId - Get personalized AI feedback");
  console.log("POST   /api/ai-feedback/update-goals/:userId - Update user goals");
  console.log("GET    /api/ai-feedback/history/:userId - Get feedback history");
  console.log("GET    /api/ai-feedback/analytics/:userId - Get progress analytics");
  
  console.log("\nIMPORTANT: Set GEMINI_API_KEY environment variable");
  console.log("Install: npm install @google/generative-ai express mongoose cors");
});
