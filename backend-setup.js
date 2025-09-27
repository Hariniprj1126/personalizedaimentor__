// Backend setup script for AI Placement Mentor
// Run this with: node backend-setup.js

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

// --- Mongoose Schemas ---
const CodingProblemSchema = new mongoose.Schema({
  id: { type: Number, required: true, unique: true },
  title: { type: String, required: true },
  difficulty: { type: String, enum: ["Easy", "Medium", "Hard"], required: true },
  tags: [String],
  solved: { type: Boolean, default: false },
  description: String,
  constraints: String,
  examples: [{
    input: String,
    output: String,
    explanation: String
  }],
  testCases: [{
    input: String,
    expectedOutput: String,
    hidden: { type: Boolean, default: false }
  }],
  starterCode: {
    javascript: String,
    python: String,
    java: String,
    cpp: String
  },
  solution: String,
  hints: [String],
  companies: [String],
  category: String,
  createdAt: { type: Date, default: Date.now }
});

const ProgressDataSchema = new mongoose.Schema({
  userId: { type: String, required: true, unique: true },
  coding: {
    solved: { type: Number, default: 0 },
    total: { type: Number, default: 0 },
    easy: { type: Number, default: 0 },
    medium: { type: Number, default: 0 },
    hard: { type: Number, default: 0 }
  },
  solvedProblems: [Number], // Array of problem IDs
  lastSolved: Date,
  updatedAt: { type: Date, default: Date.now }
});

// --- Models ---
const CodingProblem = mongoose.model("CodingProblem", CodingProblemSchema);
const ProgressData = mongoose.model("ProgressData", ProgressDataSchema);

// --- Express App ---
const app = express();
app.use(cors());
app.use(express.json());

// --- MongoDB Connection ---
mongoose.connect("mongodb://localhost:27017/placementmentor");

// --- API Routes ---

// Get all coding problems with filtering
app.get("/api/coding/problems", async (req, res) => {
  try {
    const { difficulty, tags, solved, userId } = req.query;
    let query = {};
    
    if (difficulty && difficulty !== "all") {
      query.difficulty = difficulty;
    }
    
    if (tags) {
      query.tags = { $in: tags.toString().split(",") };
    }
    
    let problems = await CodingProblem.find(query).select("-solution -testCases");
    
    // If userId is provided, merge with user's solved status
    if (userId) {
      const userProgress = await ProgressData.findOne({ userId });
      const solvedProblems = userProgress?.solvedProblems || [];
      
      problems = problems.map(problem => ({
        ...problem.toObject(),
        solved: solvedProblems.includes(problem.id)
      }));
      
      // Filter by solved status if requested
      if (solved !== undefined) {
        problems = problems.filter(problem => 
          solved === "true" ? problem.solved : !problem.solved
        );
      }
    }
    
    res.json(problems);
  } catch (error) {
    console.error("Error fetching problems:", error);
    res.status(500).json({ error: "Failed to fetch coding problems" });
  }
});

// Get specific problem by ID
app.get("/api/coding/problems/:id", async (req, res) => {
  try {
    const problemId = parseInt(req.params.id);
    const problem = await CodingProblem.findOne({ id: problemId });
    
    if (!problem) {
      return res.status(404).json({ error: "Problem not found" });
    }
    
    const { userId } = req.query;
    let response = problem.toObject();
    
    if (userId) {
      const userProgress = await ProgressData.findOne({ userId });
      const solvedProblems = userProgress?.solvedProblems || [];
      response.solved = solvedProblems.includes(problemId);
    }
    
    res.json(response);
  } catch (error) {
    console.error("Error fetching problem:", error);
    res.status(500).json({ error: "Failed to fetch problem" });
  }
});

// Toggle problem solved status for user
app.post("/api/coding/problems/:id/toggle", async (req, res) => {
  try {
    const problemId = parseInt(req.params.id);
    const { userId } = req.body;
    
    if (!userId) {
      return res.status(400).json({ error: "User ID is required" });
    }
    
    const problem = await CodingProblem.findOne({ id: problemId });
    if (!problem) {
      return res.status(404).json({ error: "Problem not found" });
    }
    
    let userProgress = await ProgressData.findOne({ userId });
    
    if (!userProgress) {
      const totalProblems = await CodingProblem.countDocuments();
      userProgress = new ProgressData({
        userId,
        coding: {
          solved: 0,
          total: totalProblems,
          easy: 0,
          medium: 0,
          hard: 0
        },
        solvedProblems: []
      });
    }
    
    const isSolved = userProgress.solvedProblems.includes(problemId);
    
    if (isSolved) {
      // Remove from solved
      userProgress.solvedProblems = userProgress.solvedProblems.filter(id => id !== problemId);
      userProgress.coding.solved -= 1;
      userProgress.coding[problem.difficulty.toLowerCase()] -= 1;
    } else {
      // Add to solved
      userProgress.solvedProblems.push(problemId);
      userProgress.coding.solved += 1;
      userProgress.coding[problem.difficulty.toLowerCase()] += 1;
      userProgress.lastSolved = new Date();
    }
    
    userProgress.updatedAt = new Date();
    await userProgress.save();
    
    res.json({ 
      solved: !isSolved,
      progress: userProgress.coding 
    });
    
  } catch (error) {
    console.error("Error toggling problem status:", error);
    res.status(500).json({ error: "Failed to update problem status" });
  }
});

// Get user's coding progress
app.get("/api/coding/progress/:userId", async (req, res) => {
  try {
    const { userId } = req.params;
    
    let userProgress = await ProgressData.findOne({ userId });
    
    if (!userProgress) {
      const totalProblems = await CodingProblem.countDocuments();
      userProgress = new ProgressData({
        userId,
        coding: {
          solved: 0,
          total: totalProblems,
          easy: 0,
          medium: 0,
          hard: 0
        },
        solvedProblems: []
      });
      await userProgress.save();
    } else {
      // Update total count in case new problems were added
      const totalProblems = await CodingProblem.countDocuments();
      userProgress.coding.total = totalProblems;
      await userProgress.save();
    }
    
    res.json(userProgress);
  } catch (error) {
    console.error("Error fetching progress:", error);
    res.status(500).json({ error: "Failed to fetch progress" });
  }
});

// Get coding statistics
app.get("/api/coding/stats", async (req, res) => {
  try {
    const totalProblems = await CodingProblem.countDocuments();
    const easyCount = await CodingProblem.countDocuments({ difficulty: "Easy" });
    const mediumCount = await CodingProblem.countDocuments({ difficulty: "Medium" });
    const hardCount = await CodingProblem.countDocuments({ difficulty: "Hard" });
    
    res.json({
      total: totalProblems,
      easy: easyCount,
      medium: mediumCount,
      hard: hardCount
    });
  } catch (error) {
    console.error("Error fetching stats:", error);
    res.status(500).json({ error: "Failed to fetch statistics" });
  }
});

// Create new problem (admin)
app.post("/api/coding/problems", async (req, res) => {
  try {
    const problem = new CodingProblem(req.body);
    await problem.save();
    res.status(201).json(problem);
  } catch (error) {
    console.error("Error creating problem:", error);
    res.status(500).json({ error: "Failed to create problem" });
  }
});

// Seed sample problems
app.post("/api/coding/seed", async (req, res) => {
  try {
    await CodingProblem.deleteMany({}); // Clear existing problems
    
    const sampleProblems = [
      {
        id: 1,
        title: "Two Sum",
        difficulty: "Easy",
        tags: ["Array", "Hash Table"],
        solved: false,
        description: "Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.",
        constraints: "2 <= nums.length <= 10^4\n-10^9 <= nums[i] <= 10^9\n-10^9 <= target <= 10^9",
        examples: [{
          input: "nums = [2,7,11,15], target = 9",
          output: "[0,1]",
          explanation: "Because nums[0] + nums[1] == 9, we return [0, 1]."
        }],
        companies: ["Amazon", "Google", "Microsoft"],
        category: "Arrays",
        starterCode: {
          javascript: "function twoSum(nums, target) {\n    // Your code here\n}",
          python: "def twoSum(nums, target):\n    # Your code here\n    pass",
          java: "public int[] twoSum(int[] nums, int target) {\n    // Your code here\n    return new int[0];\n}",
          cpp: "vector<int> twoSum(vector<int>& nums, int target) {\n    // Your code here\n    return {};\n}"
        },
        hints: [
          "A really brute force way would be to search for all possible pairs of numbers but that would be too slow.",
          "Again, the thing with arrays is that we want to use the fact that we can look up elements in O(1) time."
        ]
      },
      {
        id: 2,
        title: "Valid Parentheses",
        difficulty: "Easy",
        tags: ["String", "Stack"],
        solved: false,
        description: "Given a string s containing just the characters '(', ')', '{', '}', '[' and ']', determine if the input string is valid.",
        constraints: "1 <= s.length <= 10^4\ns consists of parentheses only '()[]{}'.",
        examples: [{
          input: 's = "()"',
          output: "true",
          explanation: "The string contains valid parentheses."
        }],
        companies: ["Facebook", "Apple"],
        category: "Strings",
        starterCode: {
          javascript: "function isValid(s) {\n    // Your code here\n}",
          python: "def isValid(s):\n    # Your code here\n    pass",
          java: "public boolean isValid(String s) {\n    // Your code here\n    return false;\n}",
          cpp: "bool isValid(string s) {\n    // Your code here\n    return false;\n}"
        },
        hints: [
          "Use a stack to keep track of opening brackets.",
          "When you encounter a closing bracket, check if it matches the most recent opening bracket."
        ]
      },
      {
        id: 3,
        title: "Merge Two Sorted Lists",
        difficulty: "Easy",
        tags: ["Linked List", "Recursion"],
        solved: false,
        description: "You are given the heads of two sorted linked lists list1 and list2. Merge the two lists in a one sorted list.",
        companies: ["LinkedIn", "Amazon"],
        category: "Linked Lists",
        starterCode: {
          javascript: "function mergeTwoLists(list1, list2) {\n    // Your code here\n}",
          python: "def mergeTwoLists(list1, list2):\n    # Your code here\n    pass",
          java: "public ListNode mergeTwoLists(ListNode list1, ListNode list2) {\n    // Your code here\n    return null;\n}",
          cpp: "ListNode* mergeTwoLists(ListNode* list1, ListNode* list2) {\n    // Your code here\n    return nullptr;\n}"
        }
      },
      {
        id: 4,
        title: "Binary Tree Inorder Traversal",
        difficulty: "Medium",
        tags: ["Tree", "DFS", "Binary Tree"],
        solved: false,
        description: "Given the root of a binary tree, return the inorder traversal of its nodes' values.",
        companies: ["Microsoft", "Google"],
        category: "Trees",
        starterCode: {
          javascript: "function inorderTraversal(root) {\n    // Your code here\n}",
          python: "def inorderTraversal(root):\n    # Your code here\n    pass",
          java: "public List<Integer> inorderTraversal(TreeNode root) {\n    // Your code here\n    return new ArrayList<>();\n}",
          cpp: "vector<int> inorderTraversal(TreeNode* root) {\n    // Your code here\n    return {};\n}"
        }
      },
      {
        id: 5,
        title: "3Sum",
        difficulty: "Medium",
        tags: ["Array", "Two Pointers", "Sorting"],
        solved: false,
        description: "Given an integer array nums, return all the triplets [nums[i], nums[j], nums[k]] such that i != j, i != k, and j != k, and nums[i] + nums[j] + nums[k] == 0.",
        companies: ["Facebook", "Amazon"],
        category: "Arrays",
        starterCode: {
          javascript: "function threeSum(nums) {\n    // Your code here\n}",
          python: "def threeSum(nums):\n    # Your code here\n    pass",
          java: "public List<List<Integer>> threeSum(int[] nums) {\n    // Your code here\n    return new ArrayList<>();\n}",
          cpp: "vector<vector<int>> threeSum(vector<int>& nums) {\n    // Your code here\n    return {};\n}"
        }
      },
      {
        id: 6,
        title: "Regular Expression Matching",
        difficulty: "Hard",
        tags: ["String", "Dynamic Programming", "Recursion"],
        solved: false,
        description: "Given an input string s and a pattern p, implement regular expression matching with support for '.' and '*'.",
        companies: ["Google", "Facebook"],
        category: "Dynamic Programming",
        starterCode: {
          javascript: "function isMatch(s, p) {\n    // Your code here\n}",
          python: "def isMatch(s, p):\n    # Your code here\n    pass",
          java: "public boolean isMatch(String s, String p) {\n    // Your code here\n    return false;\n}",
          cpp: "bool isMatch(string s, string p) {\n    // Your code here\n    return false;\n}"
        }
      },
      {
        id: 7,
        title: "Merge k Sorted Lists",
        difficulty: "Hard",
        tags: ["Linked List", "Divide and Conquer", "Heap"],
        solved: false,
        description: "You are given an array of k linked-lists lists, each linked-list is sorted in ascending order. Merge all the linked-lists into one sorted linked-list and return it.",
        companies: ["Amazon", "Microsoft"],
        category: "Linked Lists",
        starterCode: {
          javascript: "function mergeKLists(lists) {\n    // Your code here\n}",
          python: "def mergeKLists(lists):\n    # Your code here\n    pass",
          java: "public ListNode mergeKLists(ListNode[] lists) {\n    // Your code here\n    return null;\n}",
          cpp: "ListNode* mergeKLists(vector<ListNode*>& lists) {\n    // Your code here\n    return nullptr;\n}"
        }
      }
    ];
    
    await CodingProblem.insertMany(sampleProblems);
    
    res.json({ 
      message: "Sample problems seeded successfully",
      count: sampleProblems.length 
    });
  } catch (error) {
    console.error("Error seeding problems:", error);
    res.status(500).json({ error: "Failed to seed problems" });
  }
});

// --- Start Server ---
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Coding Practice Backend running on http://localhost:${PORT}`);
  console.log("\nAvailable endpoints:");
  console.log("GET    /api/coding/problems - Get all problems (with filters)");
  console.log("GET    /api/coding/problems/:id - Get specific problem");
  console.log("POST   /api/coding/problems/:id/toggle - Toggle solved status");
  console.log("GET    /api/coding/progress/:userId - Get user progress");
  console.log("GET    /api/coding/stats - Get problem statistics");
  console.log("POST   /api/coding/problems - Create new problem");
  console.log("POST   /api/coding/seed - Seed sample problems");
});
