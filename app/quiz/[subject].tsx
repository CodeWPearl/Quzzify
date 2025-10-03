import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
  Alert,
  ActivityIndicator,
  ViewStyle,
  TextStyle,
  Animated,
  Easing,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import ConfettiCannon from 'react-native-confetti-cannon';
import { Colors, Theme } from '@/constants/theme';
import { useAuth } from '@/contexts/AuthContext';
import { useLocalSearchParams, router } from 'expo-router';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '@/config/firebase';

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
  const [loading, setLoading] = useState(true);
  const [answered, setAnswered] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);

  // Animation refs
  const questionSlide = useRef(new Animated.Value(0)).current;
  const questionOpacity = useRef(new Animated.Value(1)).current;
  const optionAnimations = useRef(Array.from({ length: 4 }, () => new Animated.Value(0))).current;
  const progressAnimation = useRef(new Animated.Value(0)).current;
  const cardScale = useRef(new Animated.Value(0.9)).current;
  const cardOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    generateQuizQuestions();
  }, [subject]);

  const generateQuizQuestions = async () => {
    try {
      setLoading(true);
      
      // Try to use Gemini API first, fallback to sample questions
      try {
        const { generateQuizWithGemini } = await import('@/services/geminiService');
        const geminiQuestions = await generateQuizWithGemini(subject || 'general', 5);
        setQuestions(geminiQuestions);
      } catch (geminiError) {
        console.log('Gemini API not available, using sample questions:', geminiError);
        // Fallback to sample questions
        const sampleQuestions = generateSampleQuestions(subject || 'general');
        // Simulate API delay for consistent UX
        await new Promise(resolve => setTimeout(resolve, 1500));
        setQuestions(sampleQuestions);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to generate quiz questions');
      router.back();
    } finally {
      setLoading(false);
    }
  };

  const generateSampleQuestions = (subjectName: string): Question[] => {
    const questionSets: { [key: string]: Question[] } = {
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
          question: "What gas do plants absorb from the atmosphere during photosynthesis?",
          options: ["Oxygen", "Nitrogen", "Carbon Dioxide", "Hydrogen"],
          correctAnswer: 2,
          explanation: "Plants absorb carbon dioxide and convert it to oxygen during photosynthesis."
        },
        {
          question: "What is the hardest natural substance on Earth?",
          options: ["Gold", "Iron", "Diamond", "Platinum"],
          correctAnswer: 2,
          explanation: "Diamond is the hardest natural substance, rating 10 on the Mohs scale."
        },
        {
          question: "How many bones are there in an adult human body?",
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
          question: "What is the value of π (pi) rounded to two decimal places?",
          options: ["3.14", "3.15", "3.16", "3.17"],
          correctAnswer: 0,
          explanation: "π (pi) is approximately 3.14159, which rounds to 3.14."
        },
        {
          question: "If a triangle has angles of 90° and 45°, what is the third angle?",
          options: ["30°", "45°", "60°", "90°"],
          correctAnswer: 1,
          explanation: "The sum of angles in a triangle is 180°. So 180° - 90° - 45° = 45°."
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
          explanation: "√144 = 12 because 12 × 12 = 144"
        }
      ],
      history: [
        {
          question: "In which year did World War II end?",
          options: ["1944", "1945", "1946", "1947"],
          correctAnswer: 1,
          explanation: "World War II ended in 1945 with the surrender of Japan."
        },
        {
          question: "Who was the first President of the United States?",
          options: ["Thomas Jefferson", "John Adams", "George Washington", "Benjamin Franklin"],
          correctAnswer: 2,
          explanation: "George Washington was the first President of the United States (1789-1797)."
        },
        {
          question: "Which ancient wonder of the world was located in Alexandria?",
          options: ["Hanging Gardens", "Lighthouse", "Colossus", "Mausoleum"],
          correctAnswer: 1,
          explanation: "The Lighthouse of Alexandria was one of the Seven Wonders of the Ancient World."
        },
        {
          question: "The Renaissance period began in which country?",
          options: ["France", "Germany", "Italy", "Spain"],
          correctAnswer: 2,
          explanation: "The Renaissance began in Italy during the 14th century."
        },
        {
          question: "Who wrote the Declaration of Independence?",
          options: ["George Washington", "Benjamin Franklin", "John Adams", "Thomas Jefferson"],
          correctAnswer: 3,
          explanation: "Thomas Jefferson was the primary author of the Declaration of Independence."
        }
      ],
      english: [
        {
          question: "What is the plural of 'child'?",
          options: ["childs", "children", "childes", "child's"],
          correctAnswer: 1,
          explanation: "'Children' is the correct plural form of 'child'."
        },
        {
          question: "Which of these is a synonym for 'happy'?",
          options: ["Sad", "Angry", "Joyful", "Tired"],
          correctAnswer: 2,
          explanation: "'Joyful' means feeling or expressing great happiness."
        },
        {
          question: "What type of word is 'quickly'?",
          options: ["Noun", "Verb", "Adjective", "Adverb"],
          correctAnswer: 3,
          explanation: "'Quickly' is an adverb that describes how an action is performed."
        },
        {
          question: "Which sentence is grammatically correct?",
          options: ["Me and John went to school", "John and I went to school", "John and me went to school", "I and John went to school"],
          correctAnswer: 1,
          explanation: "'John and I went to school' is the correct form using the subject pronoun 'I'."
        },
        {
          question: "What is the past tense of 'run'?",
          options: ["runned", "ran", "runs", "running"],
          correctAnswer: 1,
          explanation: "'Ran' is the past tense of the irregular verb 'run'."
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

  const handleRetakeQuiz = () => {
    setCurrentQuestionIndex(0);
    setSelectedAnswer(null);
    setScore(0);
    setShowResult(false);
    setAnswered(false);
    generateQuizQuestions();
  };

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
            <Animated.View style={[styles.loadingCard, { opacity: cardOpacity }]}>
              <ActivityIndicator size="large" color="#FFFFFF" />
              <Text style={styles.loadingText}>Generating quiz questions...</Text>
              <Text style={styles.loadingSubtext}>Please wait while we create personalized questions for you ✨</Text>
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
});