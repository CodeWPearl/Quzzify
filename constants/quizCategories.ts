// Quiz Categories and Subcategories Configuration

export interface QuizSubcategory {
  id: string;
  name: string;
  icon: string;
  color: string;
  darkColor: string;
}

export interface QuizCategory {
  id: string;
  name: string;
  icon: string;
  color: string;
  darkColor: string;
  subcategories: QuizSubcategory[];
}

export const quizCategories: QuizCategory[] = [
  {
    id: 'subjects',
    name: 'Academic Subjects',
    icon: '📚',
    color: '#8B5CF6',
    darkColor: '#7C3AED',
    subcategories: [
      { id: 'math', name: 'Mathematics', icon: '📐', color: '#3B82F6', darkColor: '#2563EB' },
      { id: 'science', name: 'Science', icon: '🧪', color: '#10B981', darkColor: '#059669' },
      { id: 'history', name: 'History', icon: '⏳', color: '#F59E0B', darkColor: '#D97706' },
      { id: 'english', name: 'English', icon: '📝', color: '#EF4444', darkColor: '#DC2626' },
      { id: 'geography', name: 'Geography', icon: '🌍', color: '#06B6D4', darkColor: '#0891B2' },
      { id: 'biology', name: 'Biology', icon: '🧬', color: '#10B981', darkColor: '#059669' },
    ],
  },
  {
    id: 'sports',
    name: 'Sports & Athletics',
    icon: '⚽',
    color: '#F97316',
    darkColor: '#EA580C',
    subcategories: [
      { id: 'football', name: 'Football', icon: '⚽', color: '#10B981', darkColor: '#059669' },
      { id: 'cricket', name: 'Cricket', icon: '🏏', color: '#3B82F6', darkColor: '#2563EB' },
      { id: 'basketball', name: 'Basketball', icon: '🏀', color: '#F97316', darkColor: '#EA580C' },
      { id: 'tennis', name: 'Tennis', icon: '🎾', color: '#FBBF24', darkColor: '#F59E0B' },
      { id: 'olympics', name: 'Olympics', icon: '🏅', color: '#EF4444', darkColor: '#DC2626' },
      { id: 'general-sports', name: 'General Sports', icon: '🏆', color: '#8B5CF6', darkColor: '#7C3AED' },
    ],
  },
  {
    id: 'general-knowledge',
    name: 'General Knowledge',
    icon: '🌍',
    color: '#06B6D4',
    darkColor: '#0891B2',
    subcategories: [
      { id: 'world-affairs', name: 'World Affairs', icon: '🌐', color: '#3B82F6', darkColor: '#2563EB' },
      { id: 'culture', name: 'Culture & Traditions', icon: '🎭', color: '#EC4899', darkColor: '#DB2777' },
      { id: 'technology', name: 'Technology', icon: '💻', color: '#8B5CF6', darkColor: '#7C3AED' },
      { id: 'nature', name: 'Nature & Wildlife', icon: '🦁', color: '#10B981', darkColor: '#059669' },
      { id: 'space', name: 'Space & Astronomy', icon: '🚀', color: '#6366F1', darkColor: '#4F46E5' },
      { id: 'trivia', name: 'Random Trivia', icon: '🎲', color: '#F59E0B', darkColor: '#D97706' },
    ],
  },
  {
    id: 'entertainment',
    name: 'Entertainment',
    icon: '🎬',
    color: '#EC4899',
    darkColor: '#DB2777',
    subcategories: [
      { id: 'movies', name: 'Movies', icon: '🎬', color: '#EF4444', darkColor: '#DC2626' },
      { id: 'music', name: 'Music', icon: '🎵', color: '#8B5CF6', darkColor: '#7C3AED' },
      { id: 'tv-shows', name: 'TV Shows', icon: '📺', color: '#3B82F6', darkColor: '#2563EB' },
      { id: 'celebrities', name: 'Celebrities', icon: '⭐', color: '#FBBF24', darkColor: '#F59E0B' },
      { id: 'gaming', name: 'Gaming', icon: '🎮', color: '#06B6D4', darkColor: '#0891B2' },
      { id: 'books', name: 'Books & Literature', icon: '📖', color: '#F97316', darkColor: '#EA580C' },
    ],
  },
];

// Helper function to get all subcategories as flat array
export const getAllSubcategories = (): QuizSubcategory[] => {
  return quizCategories.flatMap(category => category.subcategories);
};

// Helper function to find a subcategory by ID
export const getSubcategoryById = (id: string): QuizSubcategory | undefined => {
  return getAllSubcategories().find(sub => sub.id === id);
};

// Helper function to find a category by ID
export const getCategoryById = (id: string): QuizCategory | undefined => {
  return quizCategories.find(cat => cat.id === id);
};
