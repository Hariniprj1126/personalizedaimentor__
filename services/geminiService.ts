
import { GoogleGenAI, Type } from '@google/genai';
import { InterviewFeedback, ProgressData } from '../types';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable is not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const interviewFeedbackSchema = {
  type: Type.OBJECT,
  properties: {
    strengths: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'Positive aspects of the user\'s answer.'
    },
    improvements: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'Areas where the user can improve their answer.'
    },
    sampleAnswer: {
      type: Type.STRING,
      description: 'An ideal, well-structured sample answer to the question.'
    },
  },
  required: ['strengths', 'improvements', 'sampleAnswer'],
};

export const getInterviewFeedback = async (question: string, answer: string): Promise<InterviewFeedback> => {
  try {
    const prompt = `
      You are an expert technical interviewer providing feedback.
      A candidate was asked the following interview question: "${question}"
      Their answer was: "${answer}"

      Analyze the answer for correctness, clarity, communication, and structure.
      Provide constructive feedback based on the analysis.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: interviewFeedbackSchema,
      },
    });

    const jsonText = response.text.trim();
    const feedback = JSON.parse(jsonText);
    return feedback;
  } catch (error) {
    console.error("Error getting interview feedback from Gemini:", error);
    throw new Error("Failed to get feedback. Please try again.");
  }
};

export const getOverallFeedback = async (progress: ProgressData): Promise<string> => {
  try {
    const prompt = `
      You are an AI career mentor for a student preparing for job placements. 
      Here is a JSON summary of the student's progress on the platform:
      ${JSON.stringify(progress, null, 2)}

      Analyze their performance across coding, aptitude, and mock interviews.
      Identify their key strengths and weaknesses in a constructive and encouraging tone.
      Provide 3-4 specific, actionable pieces of advice on what they should focus on next to improve their placement readiness.
      For example, if they are weak in certain coding topics, suggest those. If their aptitude scores are low, suggest practice strategies.
      Format your response as clean markdown text.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    
    return response.text;
  } catch (error) {
    console.error("Error getting overall feedback from Gemini:", error);
    throw new Error("Failed to get personalized advice. Please try again.");
  }
};
