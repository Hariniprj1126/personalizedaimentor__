// AI Mentor Backend setup script for AI Placement Mentor
// Run this with: node ai-mentor-backend-setup.js

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const { GoogleGenerativeAI } = require('@google/generative-ai');

// --- Mongoose Schemas ---
const ChatMessageSchema = new mongoose.Schema({
  sessionId: { type: String, required: true },
  userId: { type: String, required: true },
  message: { type: String, required: true },
  response: { type: String, required: true },
  timestamp: { type: Date, default: Date.now },
  category: { type: String, enum: ["algorithm", "data-structure", "problem-solving", "general"], default: "general" },
  difficulty: { type: String, enum: ["Easy", "Medium", "Hard"], default: "Medium" },
  tags: [String]
});

const ChatSessionSchema = new mongoose.Schema({
  sessionId: { type: String, required: true, unique: true },
  userId: { type: String, required: true },
  title: { type: String, default: "New Chat" },
  createdAt: { type: Date, default: Date.now },
  lastMessageAt: { type: Date, default: Date.now },
  messageCount: { type: Number, default: 0 },
  isActive: { type: Boolean, default: true }
});

const MentorFeedbackSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  messageId: { type: mongoose.Schema.Types.ObjectId, ref: 'ChatMessage' },
  rating: { type: Number, min: 1, max: 5 },
  helpful: { type: Boolean },
  feedback: String,
  timestamp: { type: Date, default: Date.now }
});

// --- Models ---
const ChatMessage = mongoose.model("ChatMessage", ChatMessageSchema);
const ChatSession = mongoose.model("ChatSession", ChatSessionSchema);
const MentorFeedback = mongoose.model("MentorFeedback", MentorFeedbackSchema);

// --- Express App ---
const app = express();
app.use(cors());
app.use(express.json());

// --- MongoDB Connection ---
mongoose.connect("mongodb://localhost:27017/placementmentor");

// --- Google AI Configuration ---
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "your_api_key_here");
const model = genAI.getGenerativeModel({ model: "gemini-pro" });

// --- AI Mentor Prompt Template ---
const getMentorPrompt = (userQuestion, context) => {
  return `You are an AI Coding Mentor for placement preparation. Your role is to guide students by providing algorithmic thinking and problem-solving approaches WITHOUT giving direct code solutions.

STRICT RULES:
1. NEVER provide complete code solutions or code snippets
2. Focus on explaining algorithms, data structures, and problem-solving approaches
3. Break down complex problems into smaller steps
4. Suggest the right data structure and algorithm approach
5. Explain time and space complexity considerations
6. Give hints about edge cases to consider
7. Encourage students to implement the solution themselves

RESPONSE FORMAT:
- Start with understanding the problem
- Suggest appropriate approach/algorithm
- Break down the solution into logical steps
- Mention relevant data structures
- Discuss complexity analysis
- End with implementation hints (NO CODE)

User Question: ${userQuestion}
${context ? `Context: ${context}` : ''}

Please provide guidance focusing on algorithmic thinking and problem-solving methodology.`;
};

// --- Algorithm Knowledge Base ---
const algorithmPatterns = {
  "array": ["two pointers", "sliding window", "prefix sum", "binary search"],
  "string": ["two pointers", "sliding window", "pattern matching", "palindrome"],
  "linkedlist": ["two pointers", "fast-slow pointer", "reverse", "merge"],
  "tree": ["DFS", "BFS", "binary search tree", "tree traversal"],
  "graph": ["DFS", "BFS", "dijkstra", "union find", "topological sort"],
  "dynamic programming": ["memoization", "tabulation", "state transition", "optimal substructure"],
  "backtracking": ["recursive exploration", "pruning", "state restoration"],
  "greedy": ["local optimal", "activity selection", "interval scheduling"],
  "sorting": ["merge sort", "quick sort", "heap sort", "bucket sort"],
  "searching": ["binary search", "linear search", "ternary search"]
};

// --- Utility Functions ---
function detectProblemCategory(question) {
  const lowerQuestion = question.toLowerCase();
  
  if (lowerQuestion.includes("array") || lowerQuestion.includes("list") || lowerQuestion.includes("sum")) return "array";
  if (lowerQuestion.includes("string") || lowerQuestion.includes("substring") || lowerQuestion.includes("palindrome")) return "string";
  if (lowerQuestion.includes("tree") || lowerQuestion.includes("binary tree") || lowerQuestion.includes("node")) return "tree";
  if (lowerQuestion.includes("graph") || lowerQuestion.includes("path") || lowerQuestion.includes("connected")) return "graph";
  if (lowerQuestion.includes("dynamic") || lowerQuestion.includes("optimal") || lowerQuestion.includes("minimum") || lowerQuestion.includes("maximum")) return "dynamic programming";
  if (lowerQuestion.includes("sort") || lowerQuestion.includes("order")) return "sorting";
  if (lowerQuestion.includes("search") || lowerQuestion.includes("find")) return "searching";
  
  return "general";
}

function generateSessionId() {
  return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

// --- API Routes ---

// Start new chat session
app.post("/api/mentor/start-session", async (req, res) => {
  try {
    const { userId } = req.body;
    
    if (!userId) {
      return res.status(400).json({ error: "User ID is required" });
    }
    
    const sessionId = generateSessionId();
    
    const session = await ChatSession.create({
      sessionId,
      userId,
      title: "New AI Mentor Chat"
    });
    
    res.json({
      success: true,
      sessionId,
      message: "Chat session started successfully"
    });
    
  } catch (error) {
    console.error("Start session error:", error);
    res.status(500).json({ error: "Failed to start chat session" });
  }
});

// Send message to AI mentor
app.post("/api/mentor/chat", async (req, res) => {
  try {
    const { sessionId, userId, message } = req.body;
    
    if (!sessionId || !userId || !message) {
      return res.status(400).json({ error: "Missing required fields" });
    }
    
    // Check if session exists
    let session = await ChatSession.findOne({ sessionId, userId });
    if (!session) {
      return res.status(404).json({ error: "Chat session not found" });
    }
    
    // Detect problem category and get relevant context
    const category = detectProblemCategory(message);
    const relevantPatterns = algorithmPatterns[category] || [];
    
    // Add context about common patterns for this category
    const context = relevantPatterns.length > 0 
      ? `Common algorithms for ${category} problems: ${relevantPatterns.join(", ")}`
      : "";
    
    // Generate AI response using Gemini
    const prompt = getMentorPrompt(message, context);
    const result = await model.generateContent(prompt);
    const aiResponse = result.response.text();
    
    // Save chat message
    const chatMessage = await ChatMessage.create({
      sessionId,
      userId,
      message: message.trim(),
      response: aiResponse,
      category,
      tags: relevantPatterns
    });
    
    // Update session
    session.lastMessageAt = new Date();
    session.messageCount += 1;
    if (session.messageCount === 1) {
      // Set title based on first message
      const title = message.length > 50 ? message.substring(0, 50) + "..." : message;
      session.title = title;
    }
    await session.save();
    
    res.json({
      success: true,
      messageId: chatMessage._id,
      response: aiResponse,
      category,
      sessionInfo: {
        messageCount: session.messageCount,
        title: session.title
      }
    });
    
  } catch (error) {
    console.error("Chat error:", error);
    res.status(500).json({ 
      error: "Failed to get mentor response",
      fallbackResponse: "I'm having trouble processing your question right now. Could you try rephrasing it or ask about a specific algorithm or data structure?"
    });
  }
});

// Get chat history for a session
app.get("/api/mentor/history/:sessionId", async (req, res) => {
  try {
    const { sessionId } = req.params;
    const { userId } = req.query;
    
    if (!userId) {
      return res.status(400).json({ error: "User ID is required" });
    }
    
    const messages = await ChatMessage.find({ sessionId, userId })
      .sort({ timestamp: 1 })
      .limit(50);
    
    const session = await ChatSession.findOne({ sessionId, userId });
    
    res.json({
      success: true,
      session,
      messages
    });
    
  } catch (error) {
    console.error("Get history error:", error);
    res.status(500).json({ error: "Failed to fetch chat history" });
  }
});

// Get all chat sessions for a user
app.get("/api/mentor/sessions/:userId", async (req, res) => {
  try {
    const { userId } = req.params;
    
    const sessions = await ChatSession.find({ userId, isActive: true })
      .sort({ lastMessageAt: -1 })
      .limit(20);
    
    res.json({
      success: true,
      sessions
    });
    
  } catch (error) {
    console.error("Get sessions error:", error);
    res.status(500).json({ error: "Failed to fetch chat sessions" });
  }
});

// Submit feedback for AI response
app.post("/api/mentor/feedback", async (req, res) => {
  try {
    const { userId, messageId, rating, helpful, feedback } = req.body;
    
    if (!userId || !messageId) {
      return res.status(400).json({ error: "User ID and Message ID are required" });
    }
    
    const mentorFeedback = await MentorFeedback.create({
      userId,
      messageId,
      rating,
      helpful,
      feedback
    });
    
    res.json({
      success: true,
      message: "Feedback submitted successfully"
    });
    
  } catch (error) {
    console.error("Feedback error:", error);
    res.status(500).json({ error: "Failed to submit feedback" });
  }
});

// Get mentor suggestions based on user progress
app.get("/api/mentor/suggestions/:userId", async (req, res) => {
  try {
    const { userId } = req.params;
    
    // Get user's recent chat topics
    const recentMessages = await ChatMessage.find({ userId })
      .sort({ timestamp: -1 })
      .limit(10)
      .select("category tags");
    
    const categories = [...new Set(recentMessages.map(msg => msg.category))];
    const allTags = recentMessages.flatMap(msg => msg.tags || []);
    const frequentTags = [...new Set(allTags)];
    
    // Generate suggestions based on patterns
    const suggestions = [
      "Try solving problems step by step - break complex problems into smaller parts",
      "Focus on understanding time and space complexity for each solution approach",
      "Practice identifying the right data structure for each problem type",
      "Consider edge cases and boundary conditions in your solutions",
      "Review common algorithmic patterns like two pointers, sliding window, and divide-and-conquer"
    ];
    
    // Add category-specific suggestions
    if (categories.includes("array")) {
      suggestions.push("Master array manipulation techniques and in-place algorithms");
    }
    if (categories.includes("tree")) {
      suggestions.push("Practice both recursive and iterative tree traversal methods");
    }
    if (categories.includes("dynamic programming")) {
      suggestions.push("Focus on identifying optimal substructure and overlapping subproblems");
    }
    
    res.json({
      success: true,
      suggestions: suggestions.slice(0, 5),
      recentTopics: categories,
      recommendedPatterns: frequentTags.slice(0, 3)
    });
    
  } catch (error) {
    console.error("Suggestions error:", error);
    res.status(500).json({ error: "Failed to get mentor suggestions" });
  }
});

// Delete chat session
app.delete("/api/mentor/sessions/:sessionId", async (req, res) => {
  try {
    const { sessionId } = req.params;
    const { userId } = req.body;
    
    if (!userId) {
      return res.status(400).json({ error: "User ID is required" });
    }
    
    // Soft delete - mark as inactive
    await ChatSession.findOneAndUpdate(
      { sessionId, userId },
      { isActive: false }
    );
    
    res.json({
      success: true,
      message: "Chat session deleted successfully"
    });
    
  } catch (error) {
    console.error("Delete session error:", error);
    res.status(500).json({ error: "Failed to delete chat session" });
  }
});

// Get mentor analytics for dashboard
app.get("/api/mentor/analytics/:userId", async (req, res) => {
  try {
    const { userId } = req.params;
    
    const totalChats = await ChatMessage.countDocuments({ userId });
    const totalSessions = await ChatSession.countDocuments({ userId, isActive: true });
    
    // Get category distribution
    const categoryStats = await ChatMessage.aggregate([
      { $match: { userId } },
      { $group: { _id: "$category", count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);
    
    // Get recent activity
    const recentActivity = await ChatMessage.find({ userId })
      .sort({ timestamp: -1 })
      .limit(5)
      .select("message response timestamp category");
    
    res.json({
      success: true,
      analytics: {
        totalChats,
        totalSessions,
        categoryStats,
        recentActivity
      }
    });
    
  } catch (error) {
    console.error("Analytics error:", error);
    res.status(500).json({ error: "Failed to fetch mentor analytics" });
  }
});

// --- Start Server ---
const PORT = process.env.PORT || 5003;
app.listen(PORT, () => {
  console.log(`AI Mentor Backend running on http://localhost:${PORT}`);
  console.log("\nAvailable endpoints:");
  console.log("POST   /api/mentor/start-session - Start new chat session");
  console.log("POST   /api/mentor/chat - Send message to AI mentor");
  console.log("GET    /api/mentor/history/:sessionId - Get chat history");
  console.log("GET    /api/mentor/sessions/:userId - Get all user sessions");
  console.log("POST   /api/mentor/feedback - Submit feedback for AI response");
  console.log("GET    /api/mentor/suggestions/:userId - Get personalized suggestions");
  console.log("DELETE /api/mentor/sessions/:sessionId - Delete chat session");
  console.log("GET    /api/mentor/analytics/:userId - Get mentor usage analytics");
  
  console.log("\nIMPORTANT: Set GEMINI_API_KEY environment variable for AI functionality");
  console.log("Install dependencies: npm install @google/generative-ai express mongoose cors");
});
