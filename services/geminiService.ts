// Gemini API service for generating quiz questions with difficulty levels
// You'll need to replace 'YOUR_GEMINI_API_KEY' with your actual API key from Google AI Studio

interface Question {
  question: string;
  options: string[];
  correctAnswer: number;
  explanation?: string;
  difficulty?: 'basic' | 'medium' | 'hard';
}

interface QuizResponse {
  questions: Question[];
}

type DifficultyLevel = 'basic' | 'medium' | 'hard';

export type { DifficultyLevel };

const GEMINI_API_KEY = process.env.EXPO_PUBLIC_GEMINI_API_KEY;
const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1/models/gemini-2.5-flash:generateContent';

// Store previously asked questions to avoid duplicates (in memory for this session)
const askedQuestionsCache: { [key: string]: Set<string> } = {};

// Global cache to track ALL questions for a subject (across all difficulty levels)
const globalSubjectCache: { [subject: string]: Set<string> } = {};

// Helper function to get cache key
const getCacheKey = (subject: string, difficulty: DifficultyLevel): string => {
  return `${subject}_${difficulty}`;
};

// Helper function to check if question is duplicate
const isQuestionUnique = (subject: string, difficulty: DifficultyLevel, question: string): boolean => {
  const cacheKey = getCacheKey(subject, difficulty);
  if (!askedQuestionsCache[cacheKey]) {
    askedQuestionsCache[cacheKey] = new Set();
  }
  
  // Initialize global cache for this subject if not exists
  if (!globalSubjectCache[subject]) {
    globalSubjectCache[subject] = new Set();
  }
  
  // Normalize question for comparison (remove extra spaces, lowercase)
  const normalizedQuestion = question.toLowerCase().trim().replace(/\s+/g, ' ');
  
  // Check if question exists in difficulty-specific cache
  if (askedQuestionsCache[cacheKey].has(normalizedQuestion)) {
    console.log(`Duplicate question found in ${difficulty} cache:`, question);
    return false;
  }
  
  // Check if question exists in global subject cache (across ALL difficulty levels)
  if (globalSubjectCache[subject].has(normalizedQuestion)) {
    console.log(`Duplicate question found in global ${subject} cache:`, question);
    return false;
  }
  
  // Add to both caches
  askedQuestionsCache[cacheKey].add(normalizedQuestion);
  globalSubjectCache[subject].add(normalizedQuestion);
  return true;
};

export const generateQuizWithGemini = async (
  subject: string, 
  numQuestions: number = 5, 
  difficulty: DifficultyLevel = 'medium'
): Promise<Question[]> => {
  try {
    if (!GEMINI_API_KEY) {
      throw new Error('Gemini API key is not configured. Please add EXPO_PUBLIC_GEMINI_API_KEY to your .env file.');
    }

    // Get difficulty-specific requirements
    const difficultyGuides = {
      basic: 'BASIC/BEGINNER level - simple, straightforward concepts that are easy to understand. Focus on definitions and basic facts.',
      medium: 'MEDIUM/INTERMEDIATE level - requires moderate knowledge and understanding. Include application of concepts and analytical thinking.',
      hard: 'HARD/ADVANCED level - complex concepts requiring deep understanding and critical thinking. Include problem-solving and synthesis.'
    };

    // Get previously asked questions for this subject to avoid duplicates
    const previousQuestions = globalSubjectCache[subject] ? Array.from(globalSubjectCache[subject]) : [];
    const avoidQuestionsText = previousQuestions.length > 0 
      ? `\n\nPREVIOUSLY ASKED QUESTIONS TO AVOID (DO NOT generate similar questions):\n${previousQuestions.slice(-10).join('\n')}\n\n` 
      : '';

    // Generate a random seed for more variety
    const randomSeed = Math.floor(Math.random() * 1000000);

    const prompt = `You are a creative quiz generator. Generate ${numQuestions} COMPLETELY UNIQUE multiple choice questions about "${subject}" at ${difficultyGuides[difficulty]}.

CRITICAL REQUIREMENTS:
1. Questions MUST be UNIQUE and DIFFERENT from any previously asked questions
2. Questions must be APPROPRIATE for ${difficulty.toUpperCase()} difficulty level ONLY
3. DO NOT repeat questions or create similar variations
4. Each question must have EXACTLY 4 different options
5. Only ONE option should be correct
6. Include a clear, educational explanation for the correct answer
7. Cover DIVERSE aspects of ${subject} - don't focus on one topic
8. Make questions engaging, interesting, and educational
9. Random seed: ${randomSeed} (use this to ensure variety)
${avoidQuestionsText}
DIFFICULTY-SPECIFIC GUIDELINES for ${difficulty.toUpperCase()}:
${difficulty === 'basic' ? `
- Ask about FUNDAMENTAL concepts and definitions
- Use SIMPLE, clear language
- Test basic recall and understanding
- Examples: "What is...", "Define...", "Which of these is..."
- Avoid complex scenarios or multi-step reasoning` : ''}
${difficulty === 'medium' ? `
- Include APPLICATION of concepts in real scenarios
- Require ANALYSIS and reasoning
- Test comprehension beyond basic facts
- Examples: "How does...", "Why would...", "What happens when..."
- Include cause-and-effect relationships` : ''}
${difficulty === 'hard' ? `
- Include COMPLEX scenarios and problem-solving
- Require SYNTHESIS of multiple concepts
- Test critical thinking and deep understanding
- Examples: "Compare and contrast...", "Analyze...", "What would be the best approach..."
- Include edge cases and advanced applications` : ''}

Format the response as a JSON object with this EXACT structure:
{
  "questions": [
    {
      "question": "Question text here?",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correctAnswer": 0,
      "explanation": "Detailed explanation of why this answer is correct and why others are wrong",
      "difficulty": "${difficulty}"
    }
  ]
}

The correctAnswer should be the index (0-3) of the correct option in the options array.

Generate ${numQuestions} creative, unique, ${difficulty}-level questions about ${subject} NOW:`;

    // Add timeout to prevent long waits with retry logic
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 30000); // 30 second timeout

    try {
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
            temperature: 1.0, // Maximum temperature for maximum variety
            topK: 64,
            topP: 0.98,
            maxOutputTokens: 3048,
            candidateCount: 1,
          },
        }),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`HTTP error! status: ${response.status}, message: ${errorText}`);
      }

      const data = await response.json();
      
      if (!data.candidates || !data.candidates[0]) {
        throw new Error('Invalid response structure from Gemini API');
      }
      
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

      // Validate and filter unique questions
      const validQuestions = quizData.questions.filter(q => {
        const isValid = q.question && 
          Array.isArray(q.options) && 
          q.options.length === 4 &&
          typeof q.correctAnswer === 'number' &&
          q.correctAnswer >= 0 && 
          q.correctAnswer <= 3;
        
        if (!isValid) {
          console.log('Invalid question structure:', q);
          return false;
        }
        
        // Check if question is unique (across all difficulty levels for this subject)
        const isUnique = isQuestionUnique(subject, difficulty, q.question);
        if (!isUnique) {
          console.log('Duplicate question filtered out:', q.question);
        }
        return isUnique;
      }).map(q => ({
        ...q,
        difficulty: difficulty // Ensure difficulty is set
      }));

      if (validQuestions.length === 0) {
        console.error('No valid unique questions received from Gemini. Clearing cache and retrying...');
        // Clear the cache for this difficulty and try again (one retry)
        const cacheKey = getCacheKey(subject, difficulty);
        delete askedQuestionsCache[cacheKey];
        throw new Error('No valid unique questions received from Gemini. Please try again.');
      }

      console.log(`Generated ${validQuestions.length} unique ${difficulty} questions for ${subject}`);
      return validQuestions;
    } catch (fetchError) {
      clearTimeout(timeoutId);
      
      // Retry logic for timeout or network errors
      if (fetchError instanceof Error && fetchError.name === 'AbortError') {
        console.warn('⚠️ Gemini request timed out. Retrying once...');
        
        // Retry once with a fresh request
        const retryController = new AbortController();
        const retryTimeoutId = setTimeout(() => retryController.abort(), 30000); // 30 second timeout for retry
        
        try {
          const retryResponse = await fetch(`${GEMINI_API_URL}?key=${GEMINI_API_KEY}`, {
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
                temperature: 1.0,
                topK: 64,
                topP: 0.98,
                maxOutputTokens: 3048,
                candidateCount: 1,
              },
            }),
            signal: retryController.signal,
          });

          clearTimeout(retryTimeoutId);

          if (!retryResponse.ok) {
            const errorText = await retryResponse.text();
            throw new Error(`HTTP error! status: ${retryResponse.status}, message: ${errorText}`);
          }

          const retryData = await retryResponse.json();
          
          if (!retryData.candidates || !retryData.candidates[0]) {
            throw new Error('Invalid response structure from Gemini API');
          }
          
          const retryGeneratedText = retryData.candidates[0].content.parts[0].text;
          const retryJsonMatch = retryGeneratedText.match(/\{[\s\S]*\}/);
          
          if (!retryJsonMatch) {
            throw new Error('Failed to parse JSON from Gemini response');
          }
          
          const retryQuizData: QuizResponse = JSON.parse(retryJsonMatch[0]);
          
          if (!retryQuizData.questions || !Array.isArray(retryQuizData.questions)) {
            throw new Error('Invalid response structure from Gemini');
          }

          const retryValidQuestions = retryQuizData.questions.filter(q => {
            const isValid = q.question && 
              Array.isArray(q.options) && 
              q.options.length === 4 &&
              typeof q.correctAnswer === 'number' &&
              q.correctAnswer >= 0 && 
              q.correctAnswer <= 3;
            
            if (!isValid) {
              console.log('Invalid question structure:', q);
              return false;
            }
            
            const isUnique = isQuestionUnique(subject, difficulty, q.question);
            if (!isUnique) {
              console.log('Duplicate question filtered out:', q.question);
            }
            return isUnique;
          }).map(q => ({
            ...q,
            difficulty: difficulty
          }));

          if (retryValidQuestions.length === 0) {
            throw new Error('No valid unique questions received from Gemini after retry.');
          }

          console.log(`✅ Retry successful! Generated ${retryValidQuestions.length} unique ${difficulty} questions for ${subject}`);
          return retryValidQuestions;
          
        } catch (retryError) {
          clearTimeout(retryTimeoutId);
          if (retryError instanceof Error && retryError.name === 'AbortError') {
            throw new Error('⏱️ Request timed out twice. Please check your internet connection and try again.');
          }
          throw retryError;
        }
      }
      
      throw fetchError;
    }
  } catch (error) {
    console.error('❌ Error generating quiz with Gemini:', error);
    throw error;
  }
};

// Clear cache for a specific subject and difficulty (optional utility)
export const clearQuestionCache = (subject?: string, difficulty?: DifficultyLevel) => {
  if (subject && difficulty) {
    const cacheKey = getCacheKey(subject, difficulty);
    delete askedQuestionsCache[cacheKey];
    console.log(`Cleared cache for ${subject} - ${difficulty}`);
  } else if (subject) {
    // Clear all difficulty levels for this subject
    Object.keys(askedQuestionsCache).forEach(key => {
      if (key.startsWith(subject)) {
        delete askedQuestionsCache[key];
      }
    });
    delete globalSubjectCache[subject];
    console.log(`Cleared all caches for subject: ${subject}`);
  } else {
    // Clear all cache
    Object.keys(askedQuestionsCache).forEach(key => {
      delete askedQuestionsCache[key];
    });
    Object.keys(globalSubjectCache).forEach(key => {
      delete globalSubjectCache[key];
    });
    console.log('Cleared all question caches');
  }
};

// Get cache statistics (for debugging)
export const getCacheStats = () => {
  const stats: { [key: string]: number } = {};
  Object.keys(askedQuestionsCache).forEach(key => {
    stats[key] = askedQuestionsCache[key].size;
  });
  return {
    perDifficulty: stats,
    globalSubjects: Object.keys(globalSubjectCache).reduce((acc, subject) => {
      acc[subject] = globalSubjectCache[subject].size;
      return acc;
    }, {} as { [key: string]: number })
  };
};

export default { generateQuizWithGemini, clearQuestionCache, getCacheStats };
