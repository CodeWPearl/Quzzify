import BackButton from '@/components/BackButton';
import { db } from '@/config/firebase';
import { Colors, Theme } from '@/constants/theme';
import { useAuth } from '@/contexts/AuthContext';
import { DifficultyLevel } from '@/services/geminiService';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import React, { useEffect, useRef, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Animated,
    Dimensions,
    Easing,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TextStyle,
    TouchableOpacity,
    View,
    ViewStyle,
} from 'react-native';
import ConfettiCannon from 'react-native-confetti-cannon';

const { width, height } = Dimensions.get('window');

interface Question {
  question: string;
  options: string[];
  correctAnswer: number;
  explanation?: string;
}

interface QuizData {
  questions: Question[];
}

export default function QuizScreen() {
  const { subject } = useLocalSearchParams<{ subject: string }>();
  const { user } = useAuth();
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [showResult, setShowResult] = useState(false);
  const [loading, setLoading] = useState(false);
  const [answered, setAnswered] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [selectedDifficulty, setSelectedDifficulty] = useState<DifficultyLevel | null>(null);
  const [showDifficultySelector, setShowDifficultySelector] = useState(true);
  const [hoveredButton, setHoveredButton] = useState<string | null>(null);

  // Animation refs
  const questionSlide = useRef(new Animated.Value(0)).current;
  const questionOpacity = useRef(new Animated.Value(1)).current;
  const optionAnimations = useRef(Array.from({ length: 4 }, () => new Animated.Value(0))).current;
  const progressAnimation = useRef(new Animated.Value(0)).current;
  const cardScale = useRef(new Animated.Value(0.9)).current;
  const cardOpacity = useRef(new Animated.Value(0)).current;
  const buttonScales = useRef({
    basic: new Animated.Value(1),
    medium: new Animated.Value(1),
    hard: new Animated.Value(1),
  }).current;

  const generateQuizQuestions = async (difficulty: DifficultyLevel) => {
    try {
      setLoading(true);
      setShowDifficultySelector(false);
      
      // Try to use Gemini API first, fallback to sample questions
      try {
        const { generateQuizWithGemini } = await import('@/services/geminiService');
        const geminiQuestions = await generateQuizWithGemini(subject || 'general', 5, difficulty);
        setQuestions(geminiQuestions);
      } catch (geminiError: any) {
        console.log('Gemini API not available, using sample questions:', geminiError);
        
        // Show user-friendly error message
        const errorMessage = geminiError?.message || 'Unknown error';
        if (errorMessage.includes('timeout')) {
          Alert.alert(
            '⏱️ Connection Timeout',
            'The AI is taking too long to respond. Using sample questions instead.',
            [{ text: 'OK' }]
          );
        } else if (errorMessage.includes('API key')) {
          Alert.alert(
            '🔑 API Key Issue',
            'There\'s a problem with the AI configuration. Using sample questions instead.',
            [{ text: 'OK' }]
          );
        } else {
          // Generic error - just use sample questions silently
          console.warn('Falling back to sample questions due to:', errorMessage);
        }
        
        // Fallback to sample questions
        const sampleQuestions = generateSampleQuestions(subject || 'general');
        // Simulate API delay for consistent UX
        await new Promise(resolve => setTimeout(resolve, 1500));
        setQuestions(sampleQuestions);
      }
    } catch (error: any) {
      Alert.alert('Error', error?.message || 'Failed to generate quiz questions');
      router.back();
    } finally {
      setLoading(false);
    }
  };

  const generateSampleQuestions = (subjectName: string): Question[] => {
    const questionSets: { [key: string]: Question[] } = {
      // ACADEMIC SUBJECTS
      science: [
        {
          question: "What is the chemical symbol for gold?",
          options: ["Go", "Gd", "Au", "Ag"],
          correctAnswer: 2,
          explanation: "Au comes from the Latin word 'aurum' meaning gold."
        },
        {
          question: "What planet is closest to the Sun?",
          options: ["Venus", "Mercury", "Earth", "Mars"],
          correctAnswer: 1,
          explanation: "Mercury is the closest planet to the Sun in our solar system."
        },
        {
          question: "What gas do plants absorb during photosynthesis?",
          options: ["Oxygen", "Nitrogen", "Carbon Dioxide", "Hydrogen"],
          correctAnswer: 2,
          explanation: "Plants absorb carbon dioxide and convert it to oxygen."
        },
        {
          question: "What is the hardest natural substance on Earth?",
          options: ["Gold", "Iron", "Diamond", "Platinum"],
          correctAnswer: 2,
          explanation: "Diamond is the hardest natural substance."
        },
        {
          question: "How many bones are in an adult human body?",
          options: ["206", "208", "210", "212"],
          correctAnswer: 0,
          explanation: "An adult human skeleton has 206 bones."
        }
      ],
      math: [
        {
          question: "What is 15% of 200?",
          options: ["25", "30", "35", "40"],
          correctAnswer: 1,
          explanation: "15% of 200 = 0.15 × 200 = 30"
        },
        {
          question: "What is the value of π (pi) to two decimals?",
          options: ["3.14", "3.15", "3.16", "3.17"],
          correctAnswer: 0,
          explanation: "π is approximately 3.14159"
        },
        {
          question: "If a triangle has 90° and 45°, what is the third angle?",
          options: ["30°", "45°", "60°", "90°"],
          correctAnswer: 1,
          explanation: "180° - 90° - 45° = 45°"
        },
        {
          question: "What is 2³ (2 to the power of 3)?",
          options: ["6", "8", "9", "12"],
          correctAnswer: 1,
          explanation: "2³ = 2 × 2 × 2 = 8"
        },
        {
          question: "What is the square root of 144?",
          options: ["11", "12", "13", "14"],
          correctAnswer: 1,
          explanation: "√144 = 12"
        }
      ],
      history: [
        {
          question: "In which year did World War II end?",
          options: ["1944", "1945", "1946", "1947"],
          correctAnswer: 1,
          explanation: "World War II ended in 1945."
        },
        {
          question: "Who was the first President of the United States?",
          options: ["Thomas Jefferson", "John Adams", "George Washington", "Benjamin Franklin"],
          correctAnswer: 2,
          explanation: "George Washington was the first President (1789-1797)."
        },
        {
          question: "The Renaissance began in which country?",
          options: ["France", "Germany", "Italy", "Spain"],
          correctAnswer: 2,
          explanation: "The Renaissance began in Italy during the 14th century."
        },
        {
          question: "Who wrote the Declaration of Independence?",
          options: ["George Washington", "Benjamin Franklin", "John Adams", "Thomas Jefferson"],
          correctAnswer: 3,
          explanation: "Thomas Jefferson was the primary author."
        },
        {
          question: "In which year did the Berlin Wall fall?",
          options: ["1987", "1988", "1989", "1990"],
          correctAnswer: 2,
          explanation: "The Berlin Wall fell on November 9, 1989."
        }
      ],
      english: [
        {
          question: "What is the plural of 'child'?",
          options: ["childs", "children", "childes", "child's"],
          correctAnswer: 1,
          explanation: "'Children' is the correct plural form."
        },
        {
          question: "Which is a synonym for 'happy'?",
          options: ["Sad", "Angry", "Joyful", "Tired"],
          correctAnswer: 2,
          explanation: "'Joyful' means feeling great happiness."
        },
        {
          question: "What type of word is 'quickly'?",
          options: ["Noun", "Verb", "Adjective", "Adverb"],
          correctAnswer: 3,
          explanation: "'Quickly' is an adverb."
        },
        {
          question: "Which sentence is grammatically correct?",
          options: ["Me and John went", "John and I went", "John and me went", "I and John went"],
          correctAnswer: 1,
          explanation: "'John and I went' uses the correct pronoun."
        },
        {
          question: "What is the past tense of 'run'?",
          options: ["runned", "ran", "runs", "running"],
          correctAnswer: 1,
          explanation: "'Ran' is the past tense."
        }
      ],
      geography: [
        {
          question: "What is the capital of France?",
          options: ["London", "Berlin", "Paris", "Rome"],
          correctAnswer: 2,
          explanation: "Paris is the capital and largest city of France."
        },
        {
          question: "Which is the longest river in the world?",
          options: ["Amazon", "Nile", "Yangtze", "Mississippi"],
          correctAnswer: 1,
          explanation: "The Nile River is the longest at 6,650 km."
        },
        {
          question: "Mount Everest is located in which mountain range?",
          options: ["Alps", "Rockies", "Andes", "Himalayas"],
          correctAnswer: 3,
          explanation: "Mount Everest is in the Himalayas."
        },
        {
          question: "Which country has the largest population?",
          options: ["India", "USA", "China", "Indonesia"],
          correctAnswer: 2,
          explanation: "China has the world's largest population."
        },
        {
          question: "What is the smallest continent by land area?",
          options: ["Europe", "Australia", "Antarctica", "South America"],
          correctAnswer: 1,
          explanation: "Australia is the smallest continent."
        }
      ],
      biology: [
        {
          question: "What is the powerhouse of the cell?",
          options: ["Nucleus", "Mitochondria", "Ribosome", "Chloroplast"],
          correctAnswer: 1,
          explanation: "Mitochondria produce energy for the cell."
        },
        {
          question: "What is the largest organ in the human body?",
          options: ["Liver", "Brain", "Skin", "Heart"],
          correctAnswer: 2,
          explanation: "Skin is the largest organ of the human body."
        },
        {
          question: "What is DNA short for?",
          options: ["Deoxyribose Nucleic Acid", "Deoxyribonucleic Acid", "Diribonucleic Acid", "Dynamic Nuclear Acid"],
          correctAnswer: 1,
          explanation: "DNA stands for Deoxyribonucleic Acid."
        },
        {
          question: "How many chambers does the human heart have?",
          options: ["2", "3", "4", "5"],
          correctAnswer: 2,
          explanation: "The heart has 4 chambers: 2 atria and 2 ventricles."
        },
        {
          question: "What type of blood cells fight infection?",
          options: ["Red blood cells", "White blood cells", "Platelets", "Plasma"],
          correctAnswer: 1,
          explanation: "White blood cells fight infections and diseases."
        }
      ],

      // SPORTS & ATHLETICS
      football: [
        {
          question: "How many players are on a football team on the field?",
          options: ["9", "10", "11", "12"],
          correctAnswer: 2,
          explanation: "Each football team has 11 players on the field."
        },
        {
          question: "Which country won the 2018 FIFA World Cup?",
          options: ["Brazil", "Germany", "France", "Argentina"],
          correctAnswer: 2,
          explanation: "France won the 2018 FIFA World Cup in Russia."
        },
        {
          question: "What is it called when a player scores 3 goals in one game?",
          options: ["Double", "Hat-trick", "Triple", "Grand slam"],
          correctAnswer: 1,
          explanation: "A hat-trick is when a player scores three goals."
        },
        {
          question: "Who is known as the 'King of Football'?",
          options: ["Maradona", "Messi", "Pelé", "Ronaldo"],
          correctAnswer: 2,
          explanation: "Pelé is widely known as the 'King of Football'."
        },
        {
          question: "What is the maximum duration of a football match?",
          options: ["80 minutes", "90 minutes", "100 minutes", "120 minutes"],
          correctAnswer: 1,
          explanation: "A standard match is 90 minutes plus injury time."
        }
      ],
      cricket: [
        {
          question: "How many players are in a cricket team?",
          options: ["9", "10", "11", "12"],
          correctAnswer: 2,
          explanation: "A cricket team consists of 11 players."
        },
        {
          question: "What is the maximum number of overs in a T20 match?",
          options: ["15", "20", "25", "30"],
          correctAnswer: 1,
          explanation: "T20 cricket has a maximum of 20 overs per side."
        },
        {
          question: "Who holds the record for most runs in Test cricket?",
          options: ["Ricky Ponting", "Sachin Tendulkar", "Brian Lara", "Jacques Kallis"],
          correctAnswer: 1,
          explanation: "Sachin Tendulkar holds the record with 15,921 runs."
        },
        {
          question: "What is a 'duck' in cricket?",
          options: ["0 runs", "100 runs", "6 runs", "4 runs"],
          correctAnswer: 0,
          explanation: "A 'duck' means getting out for 0 runs."
        },
        {
          question: "Which country won the first Cricket World Cup?",
          options: ["Australia", "West Indies", "England", "India"],
          correctAnswer: 1,
          explanation: "West Indies won the first World Cup in 1975."
        }
      ],
      basketball: [
        {
          question: "How many points is a free throw worth?",
          options: ["1", "2", "3", "4"],
          correctAnswer: 0,
          explanation: "A free throw is worth 1 point."
        },
        {
          question: "How many players from each team are on the court?",
          options: ["4", "5", "6", "7"],
          correctAnswer: 1,
          explanation: "Each team has 5 players on the court."
        },
        {
          question: "Who is considered the greatest basketball player of all time?",
          options: ["LeBron James", "Kobe Bryant", "Michael Jordan", "Magic Johnson"],
          correctAnswer: 2,
          explanation: "Michael Jordan is widely regarded as the GOAT."
        },
        {
          question: "How many quarters are in an NBA game?",
          options: ["2", "3", "4", "5"],
          correctAnswer: 2,
          explanation: "An NBA game has 4 quarters of 12 minutes each."
        },
        {
          question: "What is a slam dunk?",
          options: ["A 3-pointer", "Jumping and putting ball through hoop", "A free throw", "A rebound"],
          correctAnswer: 1,
          explanation: "A slam dunk is jumping and forcefully putting the ball through the hoop."
        }
      ],
      tennis: [
        {
          question: "What is the score when it's 40-40?",
          options: ["Match point", "Deuce", "Advantage", "Game point"],
          correctAnswer: 1,
          explanation: "40-40 is called 'deuce' in tennis."
        },
        {
          question: "How many Grand Slam tournaments are there?",
          options: ["2", "3", "4", "5"],
          correctAnswer: 2,
          explanation: "There are 4 Grand Slams: Australian, French, Wimbledon, US Open."
        },
        {
          question: "Who has won the most men's Grand Slam titles?",
          options: ["Roger Federer", "Rafael Nadal", "Novak Djokovic", "Pete Sampras"],
          correctAnswer: 2,
          explanation: "Novak Djokovic holds the record with 24 Grand Slam titles."
        },
        {
          question: "What is the surface at Wimbledon?",
          options: ["Clay", "Grass", "Hard court", "Carpet"],
          correctAnswer: 1,
          explanation: "Wimbledon is played on grass courts."
        },
        {
          question: "What is an 'ace' in tennis?",
          options: ["Double fault", "Unreturnable serve", "Winning shot", "Net serve"],
          correctAnswer: 1,
          explanation: "An ace is a serve that cannot be returned."
        }
      ],
      olympics: [
        {
          question: "Where were the first modern Olympic Games held?",
          options: ["Paris", "London", "Athens", "Rome"],
          correctAnswer: 2,
          explanation: "The first modern Olympics were in Athens in 1896."
        },
        {
          question: "How often are the Summer Olympics held?",
          options: ["Every 2 years", "Every 4 years", "Every 5 years", "Every 6 years"],
          correctAnswer: 1,
          explanation: "The Summer Olympics occur every 4 years."
        },
        {
          question: "Which athlete has won the most Olympic gold medals?",
          options: ["Usain Bolt", "Michael Phelps", "Simone Biles", "Carl Lewis"],
          correctAnswer: 1,
          explanation: "Michael Phelps has won 23 Olympic gold medals."
        },
        {
          question: "What do the five Olympic rings represent?",
          options: ["Five sports", "Five continents", "Five countries", "Five colors"],
          correctAnswer: 1,
          explanation: "The rings represent the five inhabited continents."
        },
        {
          question: "Which city hosted the 2020 Olympics?",
          options: ["Beijing", "Tokyo", "Paris", "Rio"],
          correctAnswer: 1,
          explanation: "Tokyo hosted the 2020 Olympics (held in 2021)."
        }
      ],
      'general-sports': [
        {
          question: "What sport is known as 'The Sport of Kings'?",
          options: ["Polo", "Horse Racing", "Golf", "Cricket"],
          correctAnswer: 1,
          explanation: "Horse racing is known as 'The Sport of Kings'."
        },
        {
          question: "In which sport would you perform a 'slam dunk'?",
          options: ["Volleyball", "Basketball", "Tennis", "Badminton"],
          correctAnswer: 1,
          explanation: "A slam dunk is performed in basketball."
        },
        {
          question: "What is the highest possible score in bowling?",
          options: ["200", "250", "300", "350"],
          correctAnswer: 2,
          explanation: "A perfect game in bowling is 300 points."
        },
        {
          question: "Which sport uses a shuttlecock?",
          options: ["Tennis", "Squash", "Badminton", "Table Tennis"],
          correctAnswer: 2,
          explanation: "Badminton uses a shuttlecock."
        },
        {
          question: "How many holes are on a standard golf course?",
          options: ["9", "12", "18", "24"],
          correctAnswer: 2,
          explanation: "A standard golf course has 18 holes."
        }
      ],

      // GENERAL KNOWLEDGE
      'world-affairs': [
        {
          question: "What is the headquarters of the United Nations?",
          options: ["Geneva", "Paris", "New York", "Brussels"],
          correctAnswer: 2,
          explanation: "UN headquarters is in New York City, USA."
        },
        {
          question: "Which country left the European Union in 2020?",
          options: ["Norway", "Switzerland", "United Kingdom", "Iceland"],
          correctAnswer: 2,
          explanation: "The UK officially left the EU on January 31, 2020."
        },
        {
          question: "What is the largest international organization?",
          options: ["NATO", "United Nations", "WHO", "WTO"],
          correctAnswer: 1,
          explanation: "The United Nations is the largest with 193 member states."
        },
        {
          question: "Which country has the most neighbors?",
          options: ["Russia", "China", "Brazil", "Germany"],
          correctAnswer: 1,
          explanation: "China borders 14 countries, the most in the world."
        },
        {
          question: "What is the currency of Japan?",
          options: ["Yuan", "Won", "Yen", "Rupee"],
          correctAnswer: 2,
          explanation: "Japan's currency is the Yen (¥)."
        }
      ],
      culture: [
        {
          question: "What is the traditional dress of Japan called?",
          options: ["Sari", "Kimono", "Hanbok", "Ao Dai"],
          correctAnswer: 1,
          explanation: "A kimono is the traditional Japanese garment."
        },
        {
          question: "Which festival is known as the 'Festival of Lights'?",
          options: ["Christmas", "Hanukkah", "Diwali", "Eid"],
          correctAnswer: 2,
          explanation: "Diwali is the Hindu Festival of Lights."
        },
        {
          question: "The Eiffel Tower is located in which city?",
          options: ["London", "Paris", "Rome", "Berlin"],
          correctAnswer: 1,
          explanation: "The Eiffel Tower is an iconic landmark in Paris, France."
        },
        {
          question: "Which language has the most native speakers?",
          options: ["English", "Spanish", "Mandarin Chinese", "Hindi"],
          correctAnswer: 2,
          explanation: "Mandarin Chinese has over 900 million native speakers."
        },
        {
          question: "What is the art of Japanese paper folding called?",
          options: ["Ikebana", "Origami", "Bonsai", "Calligraphy"],
          correctAnswer: 1,
          explanation: "Origami is the Japanese art of paper folding."
        }
      ],
      technology: [
        {
          question: "Who is known as the father of computers?",
          options: ["Steve Jobs", "Bill Gates", "Charles Babbage", "Alan Turing"],
          correctAnswer: 2,
          explanation: "Charles Babbage designed the first mechanical computer."
        },
        {
          question: "What does 'AI' stand for?",
          options: ["Automated Intelligence", "Artificial Intelligence", "Advanced Intelligence", "Applied Intelligence"],
          correctAnswer: 1,
          explanation: "AI stands for Artificial Intelligence."
        },
        {
          question: "Which company developed the iPhone?",
          options: ["Samsung", "Google", "Apple", "Microsoft"],
          correctAnswer: 2,
          explanation: "Apple Inc. developed and manufactures the iPhone."
        },
        {
          question: "What does 'HTTP' stand for?",
          options: ["HyperText Transfer Protocol", "High Transfer Text Protocol", "HyperText Transmission Process", "High Text Transfer Process"],
          correctAnswer: 0,
          explanation: "HTTP is HyperText Transfer Protocol."
        },
        {
          question: "In what year was the World Wide Web invented?",
          options: ["1985", "1989", "1993", "1997"],
          correctAnswer: 1,
          explanation: "Tim Berners-Lee invented the WWW in 1989."
        }
      ],
      nature: [
        {
          question: "What is the largest land animal?",
          options: ["Giraffe", "Rhino", "African Elephant", "Hippo"],
          correctAnswer: 2,
          explanation: "The African elephant is the largest land animal."
        },
        {
          question: "Which tree produces acorns?",
          options: ["Pine", "Oak", "Maple", "Birch"],
          correctAnswer: 1,
          explanation: "Oak trees produce acorns."
        },
        {
          question: "What is the fastest land animal?",
          options: ["Lion", "Cheetah", "Leopard", "Antelope"],
          correctAnswer: 1,
          explanation: "The cheetah can reach speeds of 70 mph."
        },
        {
          question: "How many legs does a spider have?",
          options: ["6", "8", "10", "12"],
          correctAnswer: 1,
          explanation: "Spiders have 8 legs."
        },
        {
          question: "What is the largest ocean on Earth?",
          options: ["Atlantic", "Indian", "Arctic", "Pacific"],
          correctAnswer: 3,
          explanation: "The Pacific Ocean is the largest."
        }
      ],
      space: [
        {
          question: "How many planets are in our solar system?",
          options: ["7", "8", "9", "10"],
          correctAnswer: 1,
          explanation: "There are 8 planets since Pluto was reclassified."
        },
        {
          question: "What is the name of Earth's natural satellite?",
          options: ["Luna", "Titan", "The Moon", "Europa"],
          correctAnswer: 2,
          explanation: "Earth's natural satellite is called the Moon."
        },
        {
          question: "Which planet is known as the Red Planet?",
          options: ["Venus", "Mars", "Jupiter", "Saturn"],
          correctAnswer: 1,
          explanation: "Mars is called the Red Planet due to iron oxide."
        },
        {
          question: "Who was the first human in space?",
          options: ["Neil Armstrong", "Buzz Aldrin", "Yuri Gagarin", "John Glenn"],
          correctAnswer: 2,
          explanation: "Yuri Gagarin was the first human in space (1961)."
        },
        {
          question: "What is the closest star to Earth?",
          options: ["Alpha Centauri", "Sirius", "The Sun", "Polaris"],
          correctAnswer: 2,
          explanation: "The Sun is the closest star to Earth."
        }
      ],
      trivia: [
        {
          question: "What is the world's most popular beverage after water?",
          options: ["Coffee", "Tea", "Juice", "Soda"],
          correctAnswer: 1,
          explanation: "Tea is the second most consumed beverage globally."
        },
        {
          question: "How many colors are in a rainbow?",
          options: ["5", "6", "7", "8"],
          correctAnswer: 2,
          explanation: "A rainbow has 7 colors: ROYGBIV."
        },
        {
          question: "What is the smallest country in the world?",
          options: ["Monaco", "Vatican City", "San Marino", "Liechtenstein"],
          correctAnswer: 1,
          explanation: "Vatican City is the smallest at 0.44 km²."
        },
        {
          question: "Which instrument has 88 keys?",
          options: ["Organ", "Piano", "Keyboard", "Harpsichord"],
          correctAnswer: 1,
          explanation: "A standard piano has 88 keys."
        },
        {
          question: "What is the fear of spiders called?",
          options: ["Arachnophobia", "Claustrophobia", "Acrophobia", "Agoraphobia"],
          correctAnswer: 0,
          explanation: "Arachnophobia is the fear of spiders."
        }
      ],

      // ENTERTAINMENT
      movies: [
        {
          question: "Which movie won the Oscar for Best Picture in 2020?",
          options: ["1917", "Joker", "Parasite", "Once Upon a Time in Hollywood"],
          correctAnswer: 2,
          explanation: "Parasite won Best Picture at the 2020 Oscars."
        },
        {
          question: "Who directed 'Inception'?",
          options: ["Steven Spielberg", "Christopher Nolan", "James Cameron", "Quentin Tarantino"],
          correctAnswer: 1,
          explanation: "Christopher Nolan directed Inception (2010)."
        },
        {
          question: "What is the highest-grossing film of all time?",
          options: ["Titanic", "Avatar", "Avengers: Endgame", "Avatar: The Way of Water"],
          correctAnswer: 1,
          explanation: "Avatar (2009) is the highest-grossing film."
        },
        {
          question: "Which actor played Iron Man in the MCU?",
          options: ["Chris Evans", "Chris Hemsworth", "Robert Downey Jr.", "Mark Ruffalo"],
          correctAnswer: 2,
          explanation: "Robert Downey Jr. played Tony Stark/Iron Man."
        },
        {
          question: "In which year was the first Harry Potter movie released?",
          options: ["1999", "2000", "2001", "2002"],
          correctAnswer: 2,
          explanation: "Harry Potter and the Philosopher's Stone was released in 2001."
        }
      ],
      music: [
        {
          question: "Who is known as the 'King of Pop'?",
          options: ["Elvis Presley", "Michael Jackson", "Prince", "Freddie Mercury"],
          correctAnswer: 1,
          explanation: "Michael Jackson is known as the 'King of Pop'."
        },
        {
          question: "Which band released the album 'Abbey Road'?",
          options: ["The Rolling Stones", "The Beatles", "Led Zeppelin", "Pink Floyd"],
          correctAnswer: 1,
          explanation: "The Beatles released Abbey Road in 1969."
        },
        {
          question: "What instrument does a bassist play?",
          options: ["Guitar", "Drums", "Bass Guitar", "Keyboard"],
          correctAnswer: 2,
          explanation: "A bassist plays the bass guitar."
        },
        {
          question: "Who sang 'Bohemian Rhapsody'?",
          options: ["The Beatles", "Led Zeppelin", "Queen", "The Who"],
          correctAnswer: 2,
          explanation: "Queen's Freddie Mercury sang Bohemian Rhapsody."
        },
        {
          question: "How many strings does a standard guitar have?",
          options: ["4", "5", "6", "7"],
          correctAnswer: 2,
          explanation: "A standard guitar has 6 strings."
        }
      ],
      'tv-shows': [
        {
          question: "Which TV show features the Iron Throne?",
          options: ["The Witcher", "Game of Thrones", "Vikings", "The Last Kingdom"],
          correctAnswer: 1,
          explanation: "Game of Thrones features the iconic Iron Throne."
        },
        {
          question: "What is the longest-running animated TV show in the US?",
          options: ["Family Guy", "South Park", "The Simpsons", "SpongeBob"],
          correctAnswer: 2,
          explanation: "The Simpsons has been on air since 1989."
        },
        {
          question: "Which show features characters named Ross, Rachel, and Chandler?",
          options: ["How I Met Your Mother", "Friends", "Seinfeld", "The Office"],
          correctAnswer: 1,
          explanation: "These are main characters from Friends."
        },
        {
          question: "What is the name of the coffee shop in 'Friends'?",
          options: ["Central Perk", "Java Joe's", "Coffee Bean", "Starbucks"],
          correctAnswer: 0,
          explanation: "The gang hung out at Central Perk."
        },
        {
          question: "Which streaming service created 'Stranger Things'?",
          options: ["Hulu", "Amazon Prime", "Netflix", "Disney+"],
          correctAnswer: 2,
          explanation: "Stranger Things is a Netflix original series."
        }
      ],
      celebrities: [
        {
          question: "Which singer's real name is Stefani Joanne Angelina Germanotta?",
          options: ["Madonna", "Lady Gaga", "Katy Perry", "Beyoncé"],
          correctAnswer: 1,
          explanation: "Lady Gaga's real name is Stefani Germanotta."
        },
        {
          question: "Who was the youngest self-made billionaire?",
          options: ["Mark Zuckerberg", "Kylie Jenner", "Bill Gates", "Evan Spiegel"],
          correctAnswer: 1,
          explanation: "Kylie Jenner became a billionaire at 21."
        },
        {
          question: "Which actor played Jack in 'Titanic'?",
          options: ["Brad Pitt", "Leonardo DiCaprio", "Tom Cruise", "Matt Damon"],
          correctAnswer: 1,
          explanation: "Leonardo DiCaprio played Jack Dawson."
        },
        {
          question: "Who is married to Prince Harry?",
          options: ["Kate Middleton", "Meghan Markle", "Princess Diana", "Camilla"],
          correctAnswer: 1,
          explanation: "Prince Harry married Meghan Markle in 2018."
        },
        {
          question: "Which celebrity owns the fashion brand 'Fenty'?",
          options: ["Beyoncé", "Rihanna", "Kim Kardashian", "Jennifer Lopez"],
          correctAnswer: 1,
          explanation: "Rihanna founded Fenty Beauty and Fenty fashion."
        }
      ],
      gaming: [
        {
          question: "What is the best-selling video game of all time?",
          options: ["Tetris", "Minecraft", "GTA V", "Wii Sports"],
          correctAnswer: 1,
          explanation: "Minecraft has sold over 300 million copies."
        },
        {
          question: "Which company created the PlayStation?",
          options: ["Microsoft", "Nintendo", "Sony", "Sega"],
          correctAnswer: 2,
          explanation: "Sony developed the PlayStation console."
        },
        {
          question: "In which game do you play as 'Master Chief'?",
          options: ["Call of Duty", "Halo", "Destiny", "Gears of War"],
          correctAnswer: 1,
          explanation: "Master Chief is the protagonist of Halo."
        },
        {
          question: "What year was the first Nintendo console released?",
          options: ["1983", "1985", "1987", "1989"],
          correctAnswer: 0,
          explanation: "The Nintendo Entertainment System was released in 1983."
        },
        {
          question: "Which game features a battle royale mode called 'Warzone'?",
          options: ["Fortnite", "PUBG", "Call of Duty", "Apex Legends"],
          correctAnswer: 2,
          explanation: "Call of Duty features Warzone battle royale."
        }
      ],
      books: [
        {
          question: "Who wrote 'Romeo and Juliet'?",
          options: ["Charles Dickens", "William Shakespeare", "Jane Austen", "Mark Twain"],
          correctAnswer: 1,
          explanation: "William Shakespeare wrote Romeo and Juliet."
        },
        {
          question: "What is the first book in the Harry Potter series?",
          options: ["Chamber of Secrets", "Prisoner of Azkaban", "Philosopher's Stone", "Goblet of Fire"],
          correctAnswer: 2,
          explanation: "Harry Potter and the Philosopher's (Sorcerer's) Stone is first."
        },
        {
          question: "Who wrote '1984'?",
          options: ["Aldous Huxley", "George Orwell", "Ray Bradbury", "Isaac Asimov"],
          correctAnswer: 1,
          explanation: "George Orwell wrote the dystopian novel 1984."
        },
        {
          question: "Which book begins with 'Call me Ishmael'?",
          options: ["Moby-Dick", "The Old Man and the Sea", "Treasure Island", "Robinson Crusoe"],
          correctAnswer: 0,
          explanation: "Moby-Dick by Herman Melville begins with this line."
        },
        {
          question: "Who created Sherlock Holmes?",
          options: ["Agatha Christie", "Arthur Conan Doyle", "Edgar Allan Poe", "Raymond Chandler"],
          correctAnswer: 1,
          explanation: "Sir Arthur Conan Doyle created Sherlock Holmes."
        }
      ]
    };

    return questionSets[subjectName] || questionSets.science;
  };

  const handleAnswerSelect = (answerIndex: number) => {
    if (answered) return;
    
    setSelectedAnswer(answerIndex);
    setAnswered(true);
    
    // Check if answer is correct
    if (answerIndex === questions[currentQuestionIndex].correctAnswer) {
      setScore(score + 1);
      // Show mini confetti for correct answer
      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 1500);
    }
  };

  const handleNextQuestion = () => {
    // Animate question transition
    Animated.parallel([
      Animated.timing(questionOpacity, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(questionSlide, {
        toValue: -50,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start(() => {
      if (currentQuestionIndex < questions.length - 1) {
        setCurrentQuestionIndex(currentQuestionIndex + 1);
        setSelectedAnswer(null);
        setAnswered(false);
        
        // Reset animations for new question
        questionSlide.setValue(50);
        optionAnimations.forEach(anim => anim.setValue(0));
        
        // Animate new question in
        Animated.parallel([
          Animated.timing(questionOpacity, {
            toValue: 1,
            duration: 300,
            useNativeDriver: true,
          }),
          Animated.timing(questionSlide, {
            toValue: 0,
            duration: 300,
            useNativeDriver: true,
            easing: Easing.out(Easing.cubic),
          }),
        ]).start();
        
        // Animate options in with stagger
        optionAnimations.forEach((anim, index) => {
          Animated.timing(anim, {
            toValue: 1,
            duration: 400,
            delay: index * 100,
            useNativeDriver: true,
            easing: Easing.out(Easing.cubic),
          }).start();
        });
      } else {
        finishQuiz();
      }
    });
  };

  const finishQuiz = async () => {
    try {
      // Save quiz result to Firestore
      if (user) {
        await addDoc(collection(db, 'quizResults'), {
          userId: user.uid,
          subject: subject,
          score: score,
          totalQuestions: questions.length,
          date: serverTimestamp(),
        });
      }
      
      setShowResult(true);
    } catch (error) {
      console.error('Error saving quiz result:', error);
      setShowResult(true);
    }
  };

  const getScoreMessage = () => {
    const percentage = (score / questions.length) * 100;
    if (percentage >= 90) return "Excellent! 🎉";
    if (percentage >= 80) return "Great job! 👏";
    if (percentage >= 70) return "Good work! 👍";
    if (percentage >= 60) return "Not bad! 📚";
    return "Keep practicing! 💪";
  };

  const handleDifficultySelect = (difficulty: DifficultyLevel) => {
    // Animate button press
    Animated.sequence([
      Animated.timing(buttonScales[difficulty], {
        toValue: 0.95,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(buttonScales[difficulty], {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();

    setSelectedDifficulty(difficulty);
    setTimeout(() => {
      generateQuizQuestions(difficulty);
    }, 200);
  };

  const handleRetakeQuiz = () => {
    setCurrentQuestionIndex(0);
    setSelectedAnswer(null);
    setScore(0);
    setShowResult(false);
    setAnswered(false);
    setShowDifficultySelector(true);
    setSelectedDifficulty(null);
  };

  // Animate difficulty selector on mount
  useEffect(() => {
    if (showDifficultySelector) {
      Animated.parallel([
        Animated.spring(cardScale, {
          toValue: 1,
          friction: 8,
          tension: 40,
          useNativeDriver: true,
        }),
        Animated.timing(cardOpacity, {
          toValue: 1,
          duration: 400,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [showDifficultySelector]);

  useEffect(() => {
    if (!loading && questions.length > 0) {
      // Animate card entrance
      Animated.parallel([
        Animated.timing(cardScale, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
          easing: Easing.out(Easing.back(1.1)),
        }),
        Animated.timing(cardOpacity, {
          toValue: 1,
          duration: 600,
          useNativeDriver: true,
        }),
      ]).start();

      // Animate options with stagger
      optionAnimations.forEach((anim, index) => {
        Animated.timing(anim, {
          toValue: 1,
          duration: 400,
          delay: index * 100,
          useNativeDriver: true,
          easing: Easing.out(Easing.cubic),
        }).start();
      });
    }
  }, [loading, currentQuestionIndex]);

  // Show difficulty selector first
  if (showDifficultySelector) {
    return (
      <SafeAreaView style={styles.container}>
        <LinearGradient
          colors={['#8B5CF6', '#A855F7', '#C084FC']}
          style={styles.gradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <View style={styles.loadingContainer}>
            <Animated.View 
              style={[
                styles.difficultyCard,
                {
                  transform: [{ scale: cardScale }],
                  opacity: cardOpacity,
                },
              ]}
            >
              <Text style={styles.difficultyTitle}>Choose Difficulty Level</Text>
              <Text style={styles.difficultySubtitle}>
                {subject?.charAt(0).toUpperCase() + subject?.slice(1)} Quiz ✨
              </Text>
              
              <View style={styles.difficultyOptionsContainer}>
                <Animated.View style={{ transform: [{ scale: buttonScales.basic }] }}>
                  <TouchableOpacity
                    style={styles.difficultyOption}
                    onPress={() => handleDifficultySelect('basic')}
                    activeOpacity={0.9}
                  >
                    <LinearGradient
                      colors={['rgba(16, 185, 129, 0.9)', 'rgba(5, 150, 105, 0.9)']}
                      style={styles.difficultyGradient}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                    >
                      <View style={styles.glassOverlay} />
                      <Text style={styles.difficultyEmoji}>🌱</Text>
                      <Text style={styles.difficultyLevelText}>BASIC</Text>
                      <Text style={styles.difficultyDescription}>
                        Simple & straightforward questions
                      </Text>
                    </LinearGradient>
                  </TouchableOpacity>
                </Animated.View>

                <Animated.View style={{ transform: [{ scale: buttonScales.medium }] }}>
                  <TouchableOpacity
                    style={styles.difficultyOption}
                    onPress={() => handleDifficultySelect('medium')}
                    activeOpacity={0.9}
                  >
                    <LinearGradient
                      colors={['rgba(245, 158, 11, 0.9)', 'rgba(217, 119, 6, 0.9)']}
                      style={styles.difficultyGradient}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                    >
                      <View style={styles.glassOverlay} />
                      <Text style={styles.difficultyEmoji}>⚡</Text>
                      <Text style={styles.difficultyLevelText}>MEDIUM</Text>
                      <Text style={styles.difficultyDescription}>
                        Moderate knowledge required
                      </Text>
                    </LinearGradient>
                  </TouchableOpacity>
                </Animated.View>

                <Animated.View style={{ transform: [{ scale: buttonScales.hard }] }}>
                  <TouchableOpacity
                    style={styles.difficultyOption}
                    onPress={() => handleDifficultySelect('hard')}
                    activeOpacity={0.9}
                  >
                    <LinearGradient
                      colors={['rgba(239, 68, 68, 0.9)', 'rgba(220, 38, 38, 0.9)']}
                      style={styles.difficultyGradient}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                    >
                      <View style={styles.glassOverlay} />
                      <Text style={styles.difficultyEmoji}>🔥</Text>
                      <Text style={styles.difficultyLevelText}>HARD</Text>
                      <Text style={styles.difficultyDescription}>
                        Complex & challenging questions
                      </Text>
                    </LinearGradient>
                  </TouchableOpacity>
                </Animated.View>
              </View>
              
              <TouchableOpacity
                style={styles.difficultyBackButton}
                onPress={() => router.back()}
                activeOpacity={0.7}
              >
                <Text style={styles.difficultyBackText}>← Back</Text>
              </TouchableOpacity>
            </Animated.View>
          </View>
        </LinearGradient>
      </SafeAreaView>
    );
  }

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <LinearGradient
          colors={['#8B5CF6', '#A855F7', '#C084FC']}
          style={styles.gradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <View style={styles.loadingContainer}>
            <Animated.View style={[styles.resultCard, { opacity: cardOpacity }]}>
              {/* Spinning loader */}
              <View style={styles.loaderWrapper}>
                <ActivityIndicator size="large" color="#FFFFFF" />
              </View>
              
              {/* Loading messages */}
              <Text style={styles.loadingText}>🤖 AI is generating your quiz...</Text>
              <Text style={styles.loadingSubtext}>
                Creating {selectedDifficulty?.toUpperCase()} level questions about {subject} ✨
              </Text>
              <Text style={styles.loadingHint}>
                This may take 10-20 seconds
              </Text>
              
              {/* Progress dots animation */}
              <View style={styles.dotsContainer}>
                <View style={[styles.dot, styles.dotPulse1]} />
                <View style={[styles.dot, styles.dotPulse2]} />
                <View style={[styles.dot, styles.dotPulse3]} />
              </View>
            </Animated.View>
          </View>
        </LinearGradient>
      </SafeAreaView>
    );
  }

  if (showResult) {
    const percentage = (score / questions.length) * 100;
    const shouldShowConfetti = percentage >= 70;

    return (
      <SafeAreaView style={styles.container}>
        <LinearGradient
          colors={['#8B5CF6', '#A855F7', '#C084FC']}
          style={styles.gradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          {/* Back Button */}
          <View style={styles.backButtonContainer}>
            <BackButton 
              onPress={() => {
                // Reset quiz and go back to subject selection
                setShowResult(false);
                setCurrentQuestionIndex(0);
                setSelectedAnswer(null);
                setScore(0);
                setShowDifficultySelector(true);
                setSelectedDifficulty(null);
                router.push('/(tabs)');
              }} 
              label="Back to Subjects"
            />
          </View>

          {/* Confetti for good scores */}
          {shouldShowConfetti && (
            <ConfettiCannon
              count={150}
              origin={{ x: width / 2, y: height / 3 }}
              explosionSpeed={350}
              fallSpeed={3000}
              colors={['#8B5CF6', '#A855F7', '#C084FC', '#E879F9', '#FFFFFF']}
              autoStart={true}
            />
          )}

          <View style={styles.resultContainer}>
            <Animated.View 
              style={[
                styles.resultCard,
                {
                  transform: [{ scale: cardScale }],
                  opacity: cardOpacity,
                },
              ]}
            >
              <Text style={styles.resultTitle}>Quiz Complete! 🎉</Text>
              <Text style={styles.resultMessage}>{getScoreMessage()}</Text>
              
              <View style={styles.scoreContainer}>
                <LinearGradient
                  colors={['#FFFFFF', '#F8FAFC']}
                  style={styles.scoreCircle}
                >
                  <Text style={styles.scoreText}>{score}</Text>
                  <Text style={styles.totalText}>/ {questions.length}</Text>
                </LinearGradient>
              </View>
              
              <Text style={styles.percentageText}>
                {Math.round(percentage)}% Correct
              </Text>
              
              <View style={styles.resultButtons}>
                <TouchableOpacity
                  style={styles.retakeButton}
                  onPress={handleRetakeQuiz}
                  activeOpacity={0.8}
                >
                  <Text style={styles.retakeButtonText}>Retake Quiz</Text>
                </TouchableOpacity>
                
                <TouchableOpacity
                  style={styles.homeButton}
                  onPress={() => router.replace('/(tabs)')}
                  activeOpacity={0.8}
                >
                  <LinearGradient
                    colors={['#FFFFFF', '#F8FAFC']}
                    style={styles.homeButtonGradient}
                  >
                    <Text style={styles.homeButtonText}>Back to Home</Text>
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            </Animated.View>
          </View>
        </LinearGradient>
      </SafeAreaView>
    );
  }

  const currentQuestion = questions[currentQuestionIndex];

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient
        colors={['#8B5CF6', '#A855F7', '#C084FC']}
        style={styles.gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        {/* Mini Confetti for correct answers */}
        {showConfetti && (
          <ConfettiCannon
            count={50}
            origin={{ x: width / 2, y: height / 2 }}
            explosionSpeed={200}
            fallSpeed={2000}
            colors={['#8B5CF6', '#A855F7', '#C084FC', '#E879F9', '#FFFFFF']}
            autoStart={true}
            onAnimationEnd={() => setShowConfetti(false)}
          />
        )}

        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
            activeOpacity={0.7}
          >
            <Text style={styles.backButtonText}>← Back</Text>
          </TouchableOpacity>
          
          <View style={styles.progressContainer}>
            <Text style={styles.progressText}>
              {currentQuestionIndex + 1} of {questions.length}
            </Text>
            <Animated.View style={styles.progressBar}>
              <Animated.View 
                style={[
                  styles.progressFill, 
                  { width: `${((currentQuestionIndex + 1) / questions.length) * 100}%` }
                ]} 
              />
            </Animated.View>
          </View>
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {/* Subject */}
          <Animated.View 
            style={[
              styles.subjectContainer,
              {
                opacity: cardOpacity,
                transform: [{ scale: cardScale }],
              },
            ]}
          >
            <Text style={styles.subjectText}>
              {subject?.charAt(0).toUpperCase() + subject?.slice(1)} Quiz ✨
            </Text>
          </Animated.View>

          {/* Question */}
          <Animated.View 
            style={[
              styles.questionContainer,
              {
                opacity: questionOpacity,
                transform: [{ translateX: questionSlide }],
              },
            ]}
          >
            <Text style={styles.questionText}>{currentQuestion.question}</Text>
          </Animated.View>

          {/* Options */}
          <View style={styles.optionsContainer}>
            {currentQuestion.options.map((option, index) => {
              let optionStyle: ViewStyle | ViewStyle[] = styles.option;
              let textStyle: TextStyle | TextStyle[] = styles.optionText;
              
              if (answered) {
                if (index === currentQuestion.correctAnswer) {
                  optionStyle = [styles.option, styles.correctOption];
                  textStyle = [styles.optionText, styles.correctOptionText];
                } else if (index === selectedAnswer) {
                  optionStyle = [styles.option, styles.incorrectOption];
                  textStyle = [styles.optionText, styles.incorrectOptionText];
                }
              } else if (selectedAnswer === index) {
                optionStyle = [styles.option, styles.selectedOption];
                textStyle = [styles.optionText, styles.selectedOptionText];
              }

              return (
                <Animated.View
                  key={index}
                  style={{
                    opacity: optionAnimations[index],
                    transform: [{
                      translateY: optionAnimations[index].interpolate({
                        inputRange: [0, 1],
                        outputRange: [20, 0],
                      }),
                    }],
                  }}
                >
                  <TouchableOpacity
                    style={optionStyle}
                    onPress={() => handleAnswerSelect(index)}
                    activeOpacity={0.8}
                    disabled={answered}
                  >
                    <View style={styles.optionContent}>
                      <View style={styles.optionLabel}>
                        <Text style={styles.optionLabelText}>
                          {String.fromCharCode(65 + index)}
                        </Text>
                      </View>
                      <Text style={textStyle}>{option}</Text>
                    </View>
                  </TouchableOpacity>
                </Animated.View>
              );
            })}
          </View>

          {/* Explanation */}
          {answered && currentQuestion.explanation && (
            <View style={styles.explanationContainer}>
              <Text style={styles.explanationTitle}>Explanation:</Text>
              <Text style={styles.explanationText}>{currentQuestion.explanation}</Text>
            </View>
          )}

          {/* Next Button */}
          {answered && (
            <View style={styles.nextButtonContainer}>
              <TouchableOpacity
                style={styles.nextButton}
                onPress={handleNextQuestion}
                activeOpacity={0.8}
              >
                <LinearGradient
                  colors={[Colors.light.primary, Colors.light.secondary]}
                  style={styles.nextButtonGradient}
                >
                  <Text style={styles.nextButtonText}>
                    {currentQuestionIndex < questions.length - 1 ? 'Next Question' : 'Finish Quiz'}
                  </Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          )}
        </ScrollView>
      </LinearGradient>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  gradient: {
    flex: 1,
  },
  backButtonContainer: {
    position: 'absolute',
    top: 50,
    left: 20,
    zIndex: 10,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Theme.spacing.lg,
  },
  loadingText: {
    fontSize: Theme.fontSize.lg,
    fontWeight: '600',
    color: Colors.light.text,
    marginTop: Theme.spacing.lg,
    marginBottom: Theme.spacing.sm,
  },
  loadingSubtext: {
    fontSize: Theme.fontSize.md,
    color: Colors.light.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
  },
  header: {
    paddingHorizontal: Theme.spacing.lg,
    paddingTop: Theme.spacing.lg,
    paddingBottom: Theme.spacing.md,
  },
  backButton: {
    alignSelf: 'flex-start',
    paddingVertical: Theme.spacing.sm,
    marginBottom: Theme.spacing.md,
  },
  backButtonText: {
    fontSize: Theme.fontSize.md,
    color: Colors.light.primary,
    fontWeight: '600',
  },
  progressContainer: {
    marginBottom: Theme.spacing.sm,
  },
  progressText: {
    fontSize: Theme.fontSize.sm,
    color: Colors.light.textSecondary,
    textAlign: 'center',
    marginBottom: Theme.spacing.sm,
  },
  progressBar: {
    height: 4,
    backgroundColor: Colors.light.surface,
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: Colors.light.primary,
  },
  content: {
    flex: 1,
    paddingHorizontal: Theme.spacing.lg,
  },
  subjectContainer: {
    alignItems: 'center',
    marginBottom: Theme.spacing.xl,
  },
  subjectText: {
    fontSize: Theme.fontSize.lg,
    fontWeight: '600',
    color: Colors.light.primary,
  },
  questionContainer: {
    backgroundColor: Colors.light.background,
    borderRadius: Theme.borderRadius.lg,
    padding: Theme.spacing.lg,
    marginBottom: Theme.spacing.xl,
    shadowColor: Colors.light.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  questionText: {
    fontSize: Theme.fontSize.lg,
    fontWeight: '600',
    color: Colors.light.text,
    lineHeight: 28,
    textAlign: 'center',
  },
  optionsContainer: {
    marginBottom: Theme.spacing.xl,
    gap: Theme.spacing.md,
  },
  option: {
    backgroundColor: Colors.light.background,
    borderRadius: Theme.borderRadius.md,
    padding: Theme.spacing.lg,
    borderWidth: 2,
    borderColor: Colors.light.border,
    shadowColor: Colors.light.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  selectedOption: {
    borderColor: Colors.light.primary,
    backgroundColor: Colors.light.primary + '10',
  },
  correctOption: {
    borderColor: '#10B981',
    backgroundColor: '#10B981' + '20',
  },
  incorrectOption: {
    borderColor: '#EF4444',
    backgroundColor: '#EF4444' + '20',
  },
  optionContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  optionLabel: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.light.surface,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Theme.spacing.md,
  },
  optionLabelText: {
    fontSize: Theme.fontSize.sm,
    fontWeight: '600',
    color: Colors.light.textSecondary,
  },
  optionText: {
    flex: 1,
    fontSize: Theme.fontSize.md,
    color: Colors.light.text,
    fontWeight: '500',
  },
  selectedOptionText: {
    color: Colors.light.primary,
  },
  correctOptionText: {
    color: '#10B981',
  },
  incorrectOptionText: {
    color: '#EF4444',
  },
  explanationContainer: {
    backgroundColor: Colors.light.surface,
    borderRadius: Theme.borderRadius.md,
    padding: Theme.spacing.lg,
    marginBottom: Theme.spacing.xl,
    borderLeftWidth: 4,
    borderLeftColor: Colors.light.primary,
  },
  explanationTitle: {
    fontSize: Theme.fontSize.md,
    fontWeight: '600',
    color: Colors.light.text,
    marginBottom: Theme.spacing.sm,
  },
  explanationText: {
    fontSize: Theme.fontSize.md,
    color: Colors.light.textSecondary,
    lineHeight: 22,
  },
  nextButtonContainer: {
    marginBottom: Theme.spacing.xl,
  },
  nextButton: {
    borderRadius: Theme.borderRadius.md,
    overflow: 'hidden',
  },
  nextButtonGradient: {
    paddingVertical: Theme.spacing.md,
    alignItems: 'center',
  },
  nextButtonText: {
    color: Colors.light.background,
    fontSize: Theme.fontSize.md,
    fontWeight: '600',
  },
  resultContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Theme.spacing.lg,
  },
  resultCard: {
    backgroundColor: Colors.light.background,
    borderRadius: Theme.borderRadius.xl,
    padding: Theme.spacing.xl,
    alignItems: 'center',
    width: '100%',
    shadowColor: Colors.light.shadow,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.1,
    shadowRadius: 16,
    elevation: 8,
  },
  resultTitle: {
    fontSize: Theme.fontSize.xxl,
    fontWeight: 'bold',
    color: Colors.light.text,
    marginBottom: Theme.spacing.sm,
    textAlign: 'center',
  },
  resultMessage: {
    fontSize: Theme.fontSize.lg,
    color: Colors.light.textSecondary,
    marginBottom: Theme.spacing.xl,
    textAlign: 'center',
  },
  scoreContainer: {
    marginBottom: Theme.spacing.lg,
  },
  scoreCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: Colors.light.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  scoreText: {
    fontSize: 36,
    fontWeight: 'bold',
    color: Colors.light.background,
  },
  totalText: {
    fontSize: Theme.fontSize.md,
    color: Colors.light.background,
    opacity: 0.8,
  },
  percentageText: {
    fontSize: Theme.fontSize.lg,
    fontWeight: '600',
    color: Colors.light.primary,
    marginBottom: Theme.spacing.xl,
  },
  resultButtons: {
    width: '100%',
    gap: Theme.spacing.md,
  },
  retakeButton: {
    borderWidth: 2,
    borderColor: Colors.light.primary,
    borderRadius: Theme.borderRadius.md,
    paddingVertical: Theme.spacing.md,
    alignItems: 'center',
  },
  retakeButtonText: {
    color: Colors.light.primary,
    fontSize: Theme.fontSize.md,
    fontWeight: '600',
  },
  homeButton: {
    borderRadius: Theme.borderRadius.md,
    overflow: 'hidden',
  },
  homeButtonGradient: {
    paddingVertical: Theme.spacing.md,
    alignItems: 'center',
  },
  homeButtonText: {
    color: Colors.light.background,
    fontSize: Theme.fontSize.md,
    fontWeight: '600',
  },
  difficultyCard: {
    backgroundColor: Colors.light.background,
    borderRadius: Theme.borderRadius.xl,
    padding: Theme.spacing.xl,
    alignItems: 'center',
    width: '100%',
    maxWidth: 400,
    shadowColor: Colors.light.shadow,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.1,
    shadowRadius: 16,
    elevation: 8,
  },
  difficultyTitle: {
    fontSize: Theme.fontSize.xxl,
    fontWeight: 'bold',
    color: Colors.light.text,
    marginBottom: Theme.spacing.sm,
    textAlign: 'center',
  },
  difficultySubtitle: {
    fontSize: Theme.fontSize.lg,
    color: Colors.light.textSecondary,
    marginBottom: Theme.spacing.xl,
    textAlign: 'center',
  },
  difficultyOptionsContainer: {
    width: '100%',
    gap: Theme.spacing.md,
    marginBottom: Theme.spacing.lg,
  },
  difficultyOption: {
    width: '100%',
    borderRadius: Theme.borderRadius.lg,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },
  difficultyGradient: {
    paddingVertical: Theme.spacing.lg,
    paddingHorizontal: Theme.spacing.lg,
    alignItems: 'center',
  },
  difficultyEmoji: {
    fontSize: 40,
    marginBottom: Theme.spacing.sm,
  },
  difficultyLevelText: {
    fontSize: Theme.fontSize.xl,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: Theme.spacing.xs,
  },
  difficultyDescription: {
    fontSize: Theme.fontSize.sm,
    color: '#FFFFFF',
    opacity: 0.9,
    textAlign: 'center',
  },
  difficultyBackButton: {
    paddingVertical: Theme.spacing.sm,
    paddingHorizontal: Theme.spacing.md,
  },
  difficultyBackText: {
    fontSize: Theme.fontSize.md,
    color: Colors.light.textSecondary,
    fontWeight: '600',
  },
  glassOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: Theme.borderRadius.lg,
  },
  loaderWrapper: {
    marginBottom: Theme.spacing.lg,
    transform: [{ scale: 1.5 }],
  },
  loadingHint: {
    fontSize: Theme.fontSize.sm,
    color: Colors.light.textSecondary,
    marginTop: Theme.spacing.sm,
    textAlign: 'center',
    fontStyle: 'italic',
    opacity: 0.7,
  },
  dotsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    marginTop: Theme.spacing.lg,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: Colors.light.primary,
  },
  dotPulse1: {
    opacity: 0.3,
  },
  dotPulse2: {
    opacity: 0.6,
  },
  dotPulse3: {
    opacity: 1,
  },
});
