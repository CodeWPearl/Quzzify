// Gemini API service for generating quiz questions
// You'll need to replace 'YOUR_GEMINI_API_KEY' with your actual API key from Google AI Studio

interface Question {
  question: string;
  options: string[];
  correctAnswer: number;
  explanation?: string;
}

interface QuizResponse {
  questions: Question[];
}

const GEMINI_API_KEY = process.env.EXPO_PUBLIC_GEMINI_API_KEY;
const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent';

export const generateQuizWithGemini = async (subject: string, numQuestions: number = 5): Promise<Question[]> => {
  try {
    if (!GEMINI_API_KEY) {
      throw new Error('Gemini API key is not configured. Please add EXPO_PUBLIC_GEMINI_API_KEY to your .env file.');
    }

    const prompt = `Generate ${numQuestions} multiple choice quiz questions about ${subject}. 
    Each question should have 4 options with exactly one correct answer.
    Include a brief explanation for the correct answer.
    
    Format the response as a JSON object with this exact structure:
    {
      "questions": [
        {
          "question": "Question text here?",
          "options": ["Option A", "Option B", "Option C", "Option D"],
          "correctAnswer": 0,
          "explanation": "Brief explanation of why this answer is correct"
        }
      ]
    }
    
    Make sure the questions are appropriate for high school level and cover different aspects of ${subject}.
    The correctAnswer should be the index (0-3) of the correct option in the options array.`;

    const response = await fetch(`${GEMINI_API_URL}?key=${GEMINI_API_KEY}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: prompt
          }]
        }],
        generationConfig: {
          temperature: 0.7,
          topK: 40,
          topP: 0.95,
          maxOutputTokens: 2048,
        },
      }),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    const generatedText = data.candidates[0].content.parts[0].text;
    
    // Parse the JSON response from Gemini
    const jsonMatch = generatedText.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('Failed to parse JSON from Gemini response');
    }
    
    const quizData: QuizResponse = JSON.parse(jsonMatch[0]);
    
    // Validate the response structure
    if (!quizData.questions || !Array.isArray(quizData.questions)) {
      throw new Error('Invalid response structure from Gemini');
    }

    // Validate each question
    const validQuestions = quizData.questions.filter(q => 
      q.question && 
      Array.isArray(q.options) && 
      q.options.length === 4 &&
      typeof q.correctAnswer === 'number' &&
      q.correctAnswer >= 0 && 
      q.correctAnswer <= 3
    );

    if (validQuestions.length === 0) {
      throw new Error('No valid questions received from Gemini');
    }

    return validQuestions;
  } catch (error) {
    console.error('Error generating quiz with Gemini:', error);
    throw error;
  }
};

// Example usage:
// const questions = await generateQuizWithGemini('science', 5);

export default { generateQuizWithGemini };