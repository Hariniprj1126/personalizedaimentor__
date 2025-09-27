import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import Card from '../components/Card';
import { ChatMessage, ChatSession, MentorSuggestions } from '../types';
import { aiMentorApiService } from '../services/aiMentorApiService';
import { 
  Send, 
  Bot, 
  User, 
  Plus, 
  MessageSquare, 
  Trash2, 
  ThumbsUp, 
  ThumbsDown, 
  Star,
  Lightbulb,
  Clock,
  Tag
} from 'lucide-react';

const AIMentor: React.FC = () => {
  const navigate = useNavigate();
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [currentSession, setCurrentSession] = useState<ChatSession | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [suggestions, setSuggestions] = useState<MentorSuggestions | null>(null);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [feedback, setFeedback] = useState<Record<string, { rating: number; helpful?: boolean }>>({});
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  
  // Mock user ID - in real app, this would come from auth context
  const userId = 'user123';

  useEffect(() => {
    loadUserSessions();
    loadSuggestions();
  }, []);

  useEffect(() => {
    if (currentSession) {
      loadChatHistory(currentSession.sessionId);
    }
  }, [currentSession]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const loadUserSessions = async () => {
    try {
      const response = await aiMentorApiService.getUserSessions(userId);
      setSessions(response.sessions);
    } catch (err) {
      console.warn('Failed to load sessions:', err);
    }
  };

  const loadSuggestions = async () => {
    try {
      const data = await aiMentorApiService.getSuggestions(userId);
      setSuggestions(data);
    } catch (err) {
      console.warn('Failed to load suggestions:', err);
    }
  };

  const loadChatHistory = async (sessionId: string) => {
    try {
      setLoading(true);
      const response = await aiMentorApiService.getChatHistory(sessionId, userId);
      setMessages(response.messages);
    } catch (err) {
      setError('Failed to load chat history');
      console.error('Error loading chat history:', err);
    } finally {
      setLoading(false);
    }
  };

  const startNewSession = async () => {
    try {
      setLoading(true);
      const response = await aiMentorApiService.startSession(userId);
      
      const newSession: ChatSession = {
        sessionId: response.sessionId,
        userId,
        title: 'New Chat',
        createdAt: new Date().toISOString(),
        lastMessageAt: new Date().toISOString(),
        messageCount: 0,
        isActive: true
      };
      
      setSessions(prev => [newSession, ...prev]);
      setCurrentSession(newSession);
      setMessages([]);
      setError(null);
    } catch (err) {
      setError('Failed to start new session');
      console.error('Error starting session:', err);
    } finally {
      setLoading(false);
    }
  };

  const sendMessage = async () => {
    if (!newMessage.trim() || !currentSession || loading) return;

    const userMessage = newMessage.trim();
    setNewMessage('');
    
    // Add user message to UI immediately
    const tempUserMessage: ChatMessage = {
      sessionId: currentSession.sessionId,
      userId,
      message: userMessage,
      response: '',
      timestamp: new Date().toISOString(),
      category: 'general',
      difficulty: 'Medium'
    };
    
    setMessages(prev => [...prev, tempUserMessage]);
    setLoading(true);

    try {
      const response = await aiMentorApiService.sendMessage(
        currentSession.sessionId,
        userId,
        userMessage
      );

      // Update the temp message with the actual response
      setMessages(prev => prev.map(msg => 
        msg === tempUserMessage 
          ? {
              ...msg,
              _id: response.messageId,
              response: response.response,
              category: response.category as any,
              timestamp: new Date().toISOString()
            }
          : msg
      ));

      // Update current session
      setCurrentSession(prev => prev ? {
        ...prev,
        title: response.sessionInfo.title,
        messageCount: response.sessionInfo.messageCount,
        lastMessageAt: new Date().toISOString()
      } : null);

      // Update sessions list
      setSessions(prev => prev.map(session => 
        session.sessionId === currentSession.sessionId
          ? {
              ...session,
              title: response.sessionInfo.title,
              messageCount: response.sessionInfo.messageCount,
              lastMessageAt: new Date().toISOString()
            }
          : session
      ));

      setError(null);
    } catch (err) {
      setError('Failed to send message. Please try again.');
      console.error('Error sending message:', err);
      
      // Remove the temp message on error
      setMessages(prev => prev.filter(msg => msg !== tempUserMessage));
    } finally {
      setLoading(false);
    }
  };

  const deleteSession = async (sessionId: string) => {
    try {
      await aiMentorApiService.deleteSession(sessionId, userId);
      setSessions(prev => prev.filter(session => session.sessionId !== sessionId));
      
      if (currentSession?.sessionId === sessionId) {
        setCurrentSession(null);
        setMessages([]);
      }
    } catch (err) {
      setError('Failed to delete session');
      console.error('Error deleting session:', err);
    }
  };

  const submitFeedback = async (messageId: string, rating: number, helpful?: boolean) => {
    try {
      await aiMentorApiService.submitFeedback(userId, messageId, rating, helpful);
      setFeedback(prev => ({ ...prev, [messageId]: { rating, helpful } }));
    } catch (err) {
      console.error('Error submitting feedback:', err);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const formatTime = (timestamp: string) => {
    return new Date(timestamp).toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  const getCategoryColor = (category: string) => {
    const colors = {
      'algorithm': 'bg-blue-100 text-blue-800',
      'data-structure': 'bg-green-100 text-green-800',
      'problem-solving': 'bg-purple-100 text-purple-800',
      'general': 'bg-gray-100 text-gray-800'
    };
    return colors[category as keyof typeof colors] || colors.general;
  };

  const getDifficultyColor = (difficulty: string) => {
    const colors = {
      'Easy': 'bg-green-100 text-green-800',
      'Medium': 'bg-yellow-100 text-yellow-800',
      'Hard': 'bg-red-100 text-red-800'
    };
    return colors[difficulty as keyof typeof colors] || colors.Medium;
  };

  return (
    <div className="h-screen flex bg-gray-50">
      {/* Sidebar */}
      <div className="w-80 bg-white border-r border-gray-200 flex flex-col">
        <div className="p-4 border-b border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">AI Mentor</h2>
            <button
              onClick={startNewSession}
              disabled={loading}
              className="flex items-center space-x-2 px-3 py-2 bg-primary text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
            >
              <Plus className="h-4 w-4" />
              <span>New Chat</span>
            </button>
          </div>
          
          {suggestions && (
            <div className="mb-4">
              <button
                onClick={() => setShowSuggestions(!showSuggestions)}
                className="flex items-center space-x-2 text-sm text-gray-600 hover:text-gray-800"
              >
                <Lightbulb className="h-4 w-4" />
                <span>Suggestions</span>
              </button>
            </div>
          )}
        </div>

        {/* Suggestions Panel */}
        {showSuggestions && suggestions && (
          <div className="p-4 border-b border-gray-200 bg-yellow-50">
            <h3 className="text-sm font-medium text-gray-900 mb-2">AI Suggestions</h3>
            <div className="space-y-2">
              {suggestions.suggestions.slice(0, 3).map((suggestion, index) => (
                <div key={index} className="text-xs text-gray-600 bg-white p-2 rounded border">
                  {suggestion}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Sessions List */}
        <div className="flex-1 overflow-y-auto">
          {sessions.length === 0 ? (
            <div className="p-4 text-center text-gray-500">
              <MessageSquare className="h-8 w-8 mx-auto mb-2 text-gray-400" />
              <p className="text-sm">No chat sessions yet</p>
              <p className="text-xs">Start a new conversation with your AI mentor</p>
            </div>
          ) : (
            <div className="p-2">
              {sessions.map((session) => (
                <div
                  key={session.sessionId}
                  className={`p-3 rounded-lg cursor-pointer mb-2 transition-colors ${
                    currentSession?.sessionId === session.sessionId
                      ? 'bg-primary text-white'
                      : 'hover:bg-gray-100'
                  }`}
                  onClick={() => setCurrentSession(session)}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">
                        {session.title}
                      </p>
                      <div className="flex items-center space-x-2 text-xs opacity-75">
                        <Clock className="h-3 w-3" />
                        <span>{formatTime(session.lastMessageAt)}</span>
                        <span>•</span>
                        <span>{session.messageCount} messages</span>
                      </div>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteSession(session.sessionId);
                      }}
                      className="ml-2 p-1 hover:bg-red-100 rounded"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col">
        {currentSession ? (
          <>
            {/* Chat Header */}
            <div className="bg-white border-b border-gray-200 p-4">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-primary rounded-full">
                  <Bot className="h-5 w-5 text-white" />
                </div>
                <div>
                  <h3 className="font-medium text-gray-900">{currentSession.title}</h3>
                  <p className="text-sm text-gray-500">
                    {currentSession.messageCount} messages • Started {new Date(currentSession.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {loading && messages.length === 0 ? (
                <div className="flex items-center justify-center h-full">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                </div>
              ) : messages.length === 0 ? (
                <div className="flex items-center justify-center h-full text-center">
                  <div>
                    <Bot className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">Welcome to AI Mentor!</h3>
                    <p className="text-gray-500 mb-4">
                      Ask me anything about algorithms, data structures, or problem-solving approaches.
                    </p>
                    <div className="space-y-2">
                      <p className="text-sm text-gray-400">Try asking:</p>
                      <div className="space-y-1">
                        <p className="text-sm text-gray-600">• "How do I solve two pointer problems?"</p>
                        <p className="text-sm text-gray-600">• "What's the best approach for tree traversal?"</p>
                        <p className="text-sm text-gray-600">• "Explain dynamic programming concepts"</p>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                messages.map((message) => (
                  <div key={message._id || message.timestamp} className="space-y-4">
                    {/* User Message */}
                    <div className="flex justify-end">
                      <div className="max-w-3xl bg-primary text-white p-4 rounded-lg">
                        <p className="text-sm">{message.message}</p>
                        <p className="text-xs opacity-75 mt-1">{formatTime(message.timestamp)}</p>
                      </div>
                    </div>

                    {/* AI Response */}
                    <div className="flex space-x-3">
                      <div className="p-2 bg-gray-100 rounded-full">
                        <Bot className="h-5 w-5 text-gray-600" />
                      </div>
                      <div className="flex-1 max-w-3xl">
                        <div className="bg-white border border-gray-200 p-4 rounded-lg">
                          <div className="flex items-center space-x-2 mb-2">
                            <span className={`px-2 py-1 text-xs rounded-full ${getCategoryColor(message.category)}`}>
                              {message.category}
                            </span>
                            <span className={`px-2 py-1 text-xs rounded-full ${getDifficultyColor(message.difficulty)}`}>
                              {message.difficulty}
                            </span>
                            {message.tags && message.tags.length > 0 && (
                              <div className="flex space-x-1">
                                {message.tags.slice(0, 2).map((tag, index) => (
                                  <span key={index} className="px-2 py-1 text-xs bg-gray-100 text-gray-600 rounded-full">
                                    {tag}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                          <div className="prose prose-sm max-w-none text-gray-700">
                            {message.response.split('\n').map((line, index) => (
                              <p key={index} className="mb-2">{line}</p>
                            ))}
                          </div>
                          <div className="flex items-center justify-between mt-3">
                            <p className="text-xs text-gray-500">{formatTime(message.timestamp)}</p>
                            <div className="flex items-center space-x-2">
                              <button
                                onClick={() => submitFeedback(message._id!, 5, true)}
                                className="p-1 hover:bg-gray-100 rounded"
                                title="Helpful"
                              >
                                <ThumbsUp className="h-4 w-4 text-gray-400" />
                              </button>
                              <button
                                onClick={() => submitFeedback(message._id!, 1, false)}
                                className="p-1 hover:bg-gray-100 rounded"
                                title="Not helpful"
                              >
                                <ThumbsDown className="h-4 w-4 text-gray-400" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Message Input */}
            <div className="bg-white border-t border-gray-200 p-4">
              {error && (
                <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
                  {error}
                </div>
              )}
              <div className="flex space-x-3">
                <div className="flex-1">
                  <textarea
                    ref={textareaRef}
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="Ask your AI mentor about algorithms, data structures, or problem-solving approaches..."
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent resize-none"
                    rows={3}
                    disabled={loading}
                  />
                </div>
                <button
                  onClick={sendMessage}
                  disabled={!newMessage.trim() || loading}
                  className="px-6 py-3 bg-primary text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                >
                  <Send className="h-4 w-4" />
                  <span>Send</span>
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <MessageSquare className="h-16 w-16 mx-auto mb-4 text-gray-400" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">Select a chat session</h3>
              <p className="text-gray-500 mb-4">Choose an existing conversation or start a new one</p>
              <button
                onClick={startNewSession}
                className="px-6 py-3 bg-primary text-white rounded-lg hover:bg-blue-700"
              >
                Start New Chat
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AIMentor;
