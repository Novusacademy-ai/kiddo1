import { GoogleGenerativeAI } from '@google/generative-ai';
import { VideoResource, VisualAidResource, ReadingResource, FetchedLearningResources } from '../types';

// For Google AI Studio, we need to use the API key from https://makersuite.google.com/app/apikey
const API_KEY = 'AIzaSyD6_6aYLGIsoLF_mQ4jMgHgb5XeqJPb93I';
const genAI = new GoogleGenerativeAI(API_KEY);

export const getAIResponseStream = async (
  history: Array<{ role: "user" | "model"; parts: { text: string }[] }>,
  userInput: string,
  subject: string,
  learningStyle: string,
  useGoogleSearch: boolean = false
) => {
  try {
    const model = genAI.getGenerativeModel({ 
      model: "gemini-2.0-flash",
      generationConfig: {
        temperature: 0.7,
        topK: 40,
        topP: 0.95,
        maxOutputTokens: 1024,
      }
    });
    
    const prompt = `You are an AI tutor specializing in ${subject}. 
    The student's learning style is ${learningStyle}. 
    Previous conversation context:
    ${history.map(msg => `${msg.role}: ${msg.parts[0].text}`).join('\n')}
    
    Please provide a helpful response to: ${userInput}
    ${useGoogleSearch ? 'Include relevant examples and real-world applications.' : ''}`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    
    return {
      textChunk: response.text(),
      groundingChunks: [] // We'll implement this later if needed
    };
  } catch (error) {
    console.error('Error in getAIResponseStream:', error);
    throw error;
  }
};

export const generateQuiz = async (
  subject: string,
  topic: string,
  numQuestions: number,
  learningStyle: string
) => {
  try {
    const model = genAI.getGenerativeModel({ 
      model: "gemini-2.0-flash",
      generationConfig: {
        temperature: 0.7,
        topK: 40,
        topP: 0.95,
        maxOutputTokens: 1024,
      }
    });
    
    const prompt = `Generate ${numQuestions} multiple choice questions about ${topic} in ${subject}.
    The student's learning style is ${learningStyle}.
    Return a JSON array of questions with the following structure:
    [
      {
        "question": "string",
        "options": ["string", "string", "string", "string"],
        "correctOptionIndex": number
      }
    ]
    Ensure:
    1. Each question has exactly 4 options
    2. correctOptionIndex is 0-based (0-3)
    3. Questions are appropriate for the learning style
    4. The response is valid JSON`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    // Clean the response text to ensure it's valid JSON
    const cleanedText = text.replace(/```json\n?|\n?```/g, '').trim();
    
    try {
      const questions = JSON.parse(cleanedText);
      
      // Validate the structure
      if (!Array.isArray(questions)) {
        throw new Error('Response is not an array');
      }
      
      // Validate each question
      questions.forEach((q, index) => {
        if (!q.question || !Array.isArray(q.options) || q.options.length !== 4 || 
            typeof q.correctOptionIndex !== 'number' || q.correctOptionIndex < 0 || q.correctOptionIndex > 3) {
          throw new Error(`Invalid question structure at index ${index}`);
        }
      });
      
      return questions;
    } catch (parseError) {
      console.error('JSON parse error:', parseError);
      throw new Error('Failed to parse quiz questions');
    }
  } catch (error) {
    console.error('Error in generateQuiz:', error);
    throw error;
  }
};

export const getLearningResources = async (
  subject: string,
  learningStyle: string,
  topic: string
): Promise<FetchedLearningResources> => {
  try {
    const model = genAI.getGenerativeModel({ 
      model: "gemini-2.0-flash",
      generationConfig: {
        temperature: 0.3, // Lower temperature for more consistent output
        topK: 40,
        topP: 0.95,
        maxOutputTokens: 1024,
      }
    });
    
    const prompt = `You are a JSON generator. Generate learning resources for ${topic} in ${subject} for a ${learningStyle} learner.

IMPORTANT: Return ONLY a valid JSON object with no additional text, markdown, or formatting.

Required JSON structure:
{
  "videoSuggestions": [
    {
      "titleOrQuery": "string",
      "keywords": ["string", "string", "string"],
      "searchUrl": "string",
      "videoId": ""
    }
  ],
  "visualAids": [
    {
      "type": "string",
      "description": "string"
    }
  ],
  "furtherReading": [
    {
      "concept": "string"
    }
  ]
}

Rules:
1. Must be valid JSON
2. No markdown formatting
3. No line breaks in strings
4. No special characters
5. All strings must be properly escaped
6. Minimum 2 video suggestions
7. Minimum 2 visual aids
8. Minimum 3 further reading concepts
9. All fields must be strings or arrays of strings
10. Focus on visual learning elements`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    // Clean the response text to ensure it's valid JSON
    const cleanedText = text
      .replace(/```json\n?|\n?```/g, '') // Remove markdown code blocks
      .replace(/[\u2018\u2019]/g, "'")   // Replace smart quotes
      .replace(/[\u201C\u201D]/g, '"')   // Replace smart quotes
      .replace(/\n/g, ' ')               // Replace newlines with spaces
      .replace(/\r/g, '')                // Remove carriage returns
      .replace(/\t/g, ' ')               // Replace tabs with spaces
      .replace(/\\n/g, ' ')              // Replace escaped newlines
      .replace(/\\r/g, '')               // Replace escaped carriage returns
      .replace(/\\t/g, ' ')              // Replace escaped tabs
      .trim();
    
    try {
      // First try to parse the cleaned text
      let resources;
      try {
        resources = JSON.parse(cleanedText);
      } catch (initialParseError) {
        // If initial parse fails, try to extract JSON from the text
        const jsonMatch = cleanedText.match(/\{[\s\S]*\}/);
        if (!jsonMatch) {
          console.error('No JSON object found in response. Text:', cleanedText);
          throw new Error('No valid JSON object found in response');
        }
        try {
          resources = JSON.parse(jsonMatch[0]);
        } catch (extractError) {
          console.error('Failed to parse extracted JSON:', extractError);
          console.error('Extracted text:', jsonMatch[0]);
          throw new Error('Failed to parse extracted JSON');
        }
      }
      
      // Validate the structure
      if (!resources || typeof resources !== 'object') {
        throw new Error('Invalid resources format: not an object');
      }
      
      if (!resources.videoSuggestions || !Array.isArray(resources.videoSuggestions) || resources.videoSuggestions.length < 2) {
        throw new Error('Invalid or missing video suggestions');
      }
      
      if (!resources.visualAids || !Array.isArray(resources.visualAids) || resources.visualAids.length < 2) {
        throw new Error('Invalid or missing visual aids');
      }
      
      if (!resources.furtherReading || !Array.isArray(resources.furtherReading) || resources.furtherReading.length < 3) {
        throw new Error('Invalid or missing further reading concepts');
      }
      
      // Validate each video suggestion
      resources.videoSuggestions.forEach((video: VideoResource, index: number) => {
        if (!video.titleOrQuery || !Array.isArray(video.keywords) || !video.searchUrl) {
          throw new Error(`Invalid video suggestion at index ${index}`);
        }
      });
      
      // Validate each visual aid
      resources.visualAids.forEach((aid: VisualAidResource, index: number) => {
        if (!aid.type || !aid.description) {
          throw new Error(`Invalid visual aid at index ${index}`);
        }
      });
      
      // Validate each further reading concept
      resources.furtherReading.forEach((reading: ReadingResource, index: number) => {
        if (!reading.concept) {
          throw new Error(`Invalid further reading concept at index ${index}`);
        }
      });
      
      return resources;
    } catch (parseError: unknown) {
      console.error('JSON parse error:', parseError);
      console.error('Cleaned text:', cleanedText);
      throw new Error(`Failed to parse resources: ${parseError instanceof Error ? parseError.message : 'Unknown error'}`);
    }
  } catch (error) {
    console.error('Error in getLearningResources:', error);
    throw error;
  }
};

export const generateNotes = async (
  subject: string,
  topic: string,
  learningStyle: string,
  keywords: string
) => {
  try {
    const model = genAI.getGenerativeModel({ 
      model: "gemini-2.0-flash",
      generationConfig: {
        temperature: 0.7,
        topK: 40,
        topP: 0.95,
        maxOutputTokens: 1024,
      }
    });
    
    const prompt = `Generate study notes for ${topic} in ${subject}.
    The student's learning style is ${learningStyle}.
    Keywords to include: ${keywords}
    
    Return a JSON object with this exact structure (no additional fields or formatting):
    {
      "summary": "A clear, concise overview of ${topic}",
      "keyPoints": [
        "First key point about ${topic}",
        "Second key point about ${topic}",
        "Third key point about ${topic}"
      ],
      "examples": [
        "First practical example of ${topic}",
        "Second practical example of ${topic}",
        "Third practical example of ${topic}"
      ]
    }

    Important:
    1. Return ONLY the JSON object, no additional text or markdown
    2. Do not include any special characters or line breaks in the strings
    3. Keep all text within the JSON structure
    4. Make content suitable for ${learningStyle} learners
    5. Focus on visual elements and clear explanations
    6. Ensure all strings are properly escaped`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    // Clean the response text to ensure it's valid JSON
    const cleanedText = text
      .replace(/```json\n?|\n?```/g, '') // Remove markdown code blocks
      .replace(/[\u2018\u2019]/g, "'")   // Replace smart quotes
      .replace(/[\u201C\u201D]/g, '"')   // Replace smart quotes
      .replace(/\n/g, ' ')               // Replace newlines with spaces
      .replace(/\r/g, '')                // Remove carriage returns
      .replace(/\t/g, ' ')               // Replace tabs with spaces
      .trim();
    
    try {
      // First try to parse the cleaned text
      let notes;
      try {
        notes = JSON.parse(cleanedText);
      } catch (initialParseError) {
        // If initial parse fails, try to extract JSON from the text
        const jsonMatch = cleanedText.match(/\{[\s\S]*\}/);
        if (!jsonMatch) {
          throw new Error('No valid JSON object found in response');
        }
        notes = JSON.parse(jsonMatch[0]);
      }
      
      // Validate the structure
      if (!notes.summary || typeof notes.summary !== 'string') {
        throw new Error('Invalid or missing summary');
      }
      
      if (!notes.keyPoints || !Array.isArray(notes.keyPoints) || notes.keyPoints.length < 3) {
        throw new Error('Invalid or missing key points');
      }
      
      if (!notes.examples || !Array.isArray(notes.examples) || notes.examples.length < 3) {
        throw new Error('Invalid or missing examples');
      }
      
      // Validate each key point
      notes.keyPoints.forEach((point: string, index: number) => {
        if (typeof point !== 'string' || !point.trim()) {
          throw new Error(`Invalid key point at index ${index}`);
        }
      });
      
      // Validate each example
      notes.examples.forEach((example: string, index: number) => {
        if (typeof example !== 'string' || !example.trim()) {
          throw new Error(`Invalid example at index ${index}`);
        }
      });
      
      return notes;
    } catch (parseError: unknown) {
      console.error('JSON parse error:', parseError);
      console.error('Cleaned text:', cleanedText);
      throw new Error(`Failed to parse notes: ${parseError instanceof Error ? parseError.message : 'Unknown error'}`);
    }
  } catch (error) {
    console.error('Error in generateNotes:', error);
    throw error;
  }
};
    