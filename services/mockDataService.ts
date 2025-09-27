
import { User, CodingProblem, Difficulty, AptitudeQuestion, InterviewQuestion, ProgressData } from '../types';

export const getMockUser = (): User => ({
  name: 'Alex Doe',
  avatarUrl: 'https://picsum.photos/100',
});

export const getMockCodingProblems = (): CodingProblem[] => [
  { id: 1, title: 'Two Sum', difficulty: Difficulty.Easy, tags: ['Array', 'Hash Table'], solved: true },
  { id: 2, title: 'Valid Parentheses', difficulty: Difficulty.Easy, tags: ['String', 'Stack'], solved: true },
  { id: 3, title: 'Merge Two Sorted Lists', difficulty: Difficulty.Easy, tags: ['Linked List', 'Recursion'], solved: false },
  { id: 4, title: 'Longest Substring Without Repeating Characters', difficulty: Difficulty.Medium, tags: ['Hash Table', 'String', 'Sliding Window'], solved: true },
  { id: 5, title: '3Sum', difficulty: Difficulty.Medium, tags: ['Array', 'Two Pointers', 'Sorting'], solved: false },
  { id: 6, title: 'Binary Tree Level Order Traversal', difficulty: Difficulty.Medium, tags: ['Tree', 'BFS'], solved: false },
  { id: 7, title: 'Median of Two Sorted Arrays', difficulty: Difficulty.Hard, tags: ['Array', 'Binary Search', 'Divide and Conquer'], solved: false },
  { id: 8, title: 'Trapping Rain Water', difficulty: Difficulty.Hard, tags: ['Array', 'Two Pointers', 'Stack'], solved: false },
];

export const getMockAptitudeQuestions = (): AptitudeQuestion[] => [
  { id: 1, question: 'What is 2 + 2?', options: ['3', '4', '5', '6'], correctAnswer: '4' },
  { id: 2, question: 'Which planet is known as the Red Planet?', options: ['Earth', 'Mars', 'Jupiter', 'Saturn'], correctAnswer: 'Mars' },
  { id: 3, question: 'What is the capital of France?', options: ['Berlin', 'Madrid', 'Paris', 'Rome'], correctAnswer: 'Paris' },
  { id: 4, question: 'What is the largest mammal?', options: ['Elephant', 'Blue Whale', 'Giraffe', 'Great White Shark'], correctAnswer: 'Blue Whale' },
  { id: 5, question: 'What is the value of Pi to two decimal places?', options: ['3.12', '3.14', '3.16', '3.18'], correctAnswer: '3.14' },
];

export const getMockInterviewQuestions = (): InterviewQuestion[] => [
    { id: 1, category: 'HR', question: 'Tell me about yourself.' },
    { id: 2, category: 'HR', question: 'What are your biggest strengths and weaknesses?' },
    { id: 3, category: 'HR', question: 'Where do you see yourself in 5 years?' },
    { id: 4, category: 'Technical', question: 'Explain the difference between a list and a tuple in Python.' },
    { id: 5, category: 'Technical', question: 'What is a REST API?' },
    { id: 6, category: 'Technical', question: 'Describe the concept of "this" in JavaScript.' },
    { id: 7, category: 'Technical', question: 'What is the difference between SQL and NoSQL databases?' },
];

export const getMockProgressData = (): ProgressData => ({
  coding: {
    solved: 3,
    total: 8,
    easy: 2,
    medium: 1,
    hard: 0,
  },
  aptitude: {
    lastScore: 80,
    averageScore: 75,
    testsTaken: 4,
  },
  interviews: {
    completed: 2,
  },
});
