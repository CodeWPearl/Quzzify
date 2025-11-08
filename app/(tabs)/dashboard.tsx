import { db } from '@/config/firebase';
import { Colors, Theme } from '@/constants/theme';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { collection, DocumentData, onSnapshot, orderBy, query, QueryDocumentSnapshot, where } from 'firebase/firestore';
import React, { useEffect, useState } from 'react';
import {
    Alert,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

interface QuizResult {
  id: string;
  subject: string;
  score: number;
  totalQuestions: number;
  date: Date;
}

export default function DashboardScreen() {
  const { user, logout } = useAuth();
  const { isDark } = useTheme();
  const [quizResults, setQuizResults] = useState<QuizResult[]>([]);
  const [loading, setLoading] = useState(true);

  const colors = isDark ? Colors.dark : Colors.light;

  useEffect(() => {
    // Don't auto-redirect - let the START button control navigation
    if (!user) return;

    const q = query(
      collection(db, 'quizResults'),
      where('userId', '==', user.uid),
      orderBy('date', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const results: QuizResult[] = [];
      snapshot.forEach((doc: QueryDocumentSnapshot<DocumentData>) => {
        const data = doc.data();
        results.push({
          id: doc.id,
          subject: data.subject,
          score: data.score,
          totalQuestions: data.totalQuestions,
          date: data.date?.toDate() || new Date(),
        });
      });
      setQuizResults(results);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  const handleLogout = async () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            try {
              await logout();
              router.replace('/onboarding');
            } catch (error) {
              Alert.alert('Error', 'Failed to logout');
            }
          },
        },
      ]
    );
  };

  const getScoreColor = (score: number, total: number) => {
    const percentage = (score / total) * 100;
    if (percentage >= 80) return '#10B981';
    if (percentage >= 60) return '#F59E0B';
    return '#EF4444';
  };

  const getSubjectIcon = (subject: string) => {
    switch (subject.toLowerCase()) {
      case 'science': return '🧪';
      case 'math': case 'mathematics': return '📐';
      case 'history': return '📚';
      case 'english': return '📝';
      default: return '📋';
    }
  };

  if (!user) {
    return null;
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <LinearGradient
        colors={isDark 
          ? ['#1F2937', '#111827', '#0F172A'] 
          : ['#FFFFFF', '#F8F9FA', '#F3F4F6']
        }
        style={styles.gradient}
      >
        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <Text style={[styles.headerTitle, { color: colors.text }]}>Dashboard</Text>
              <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>
                Track your progress
              </Text>
            </View>
            <TouchableOpacity
              style={[styles.logoutButton, { borderColor: colors.border }]}
              onPress={handleLogout}
              activeOpacity={0.7}
            >
              <Text style={[styles.logoutText, { color: colors.textSecondary }]}>Logout</Text>
            </TouchableOpacity>
          </View>

          {/* Stats Cards */}
          <View style={styles.statsContainer}>
            <View style={styles.statCard}>
              <LinearGradient
                colors={isDark 
                  ? [Colors.dark.primary, Colors.dark.secondary] 
                  : [Colors.light.primary, Colors.light.secondary]
                }
                style={styles.statGradient}
              >
                <Text style={styles.statNumber}>{quizResults.length}</Text>
                <Text style={styles.statLabel}>Quizzes Taken</Text>
              </LinearGradient>
            </View>
            <View style={styles.statCard}>
              <LinearGradient
                colors={['#10B981', '#34D399']}
                style={styles.statGradient}
              >
                <Text style={styles.statNumber}>
                  {quizResults.length > 0
                    ? Math.round(
                        quizResults.reduce((acc, result) => 
                          acc + (result.score / result.totalQuestions) * 100, 0
                        ) / quizResults.length
                      )
                    : 0}%
                </Text>
                <Text style={styles.statLabel}>Average Score</Text>
              </LinearGradient>
            </View>
          </View>

          {/* Quiz History */}
          <View style={styles.historyContainer}>
            <Text style={[styles.historyTitle, { color: colors.text }]}>Quiz History</Text>
            
            {loading ? (
              <View style={styles.loadingContainer}>
                <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
                  Loading...
                </Text>
              </View>
            ) : quizResults.length === 0 ? (
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyIcon}>📊</Text>
                <Text style={[styles.emptyTitle, { color: colors.text }]}>
                  No quizzes yet
                </Text>
                <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
                  Take your first quiz to see your results here
                </Text>
                <TouchableOpacity
                  style={styles.startQuizButton}
                  onPress={() => router.push('/(tabs)')}
                  activeOpacity={0.8}
                >
                  <LinearGradient
                    colors={isDark 
                      ? [Colors.dark.primary, Colors.dark.secondary] 
                      : [Colors.light.primary, Colors.light.secondary]
                    }
                    style={styles.startQuizGradient}
                  >
                    <Text style={styles.startQuizText}>Start Quiz</Text>
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            ) : (
              <View style={styles.resultsList}>
                {quizResults.map((result) => (
                  <View key={result.id} style={[styles.resultCard, { backgroundColor: colors.surface }]}>
                    <View style={styles.resultHeader}>
                      <View style={styles.subjectInfo}>
                        <Text style={styles.subjectIcon}>
                          {getSubjectIcon(result.subject)}
                        </Text>
                        <View style={styles.subjectDetails}>
                          <Text style={[styles.subjectName, { color: colors.text }]}>
                            {result.subject.charAt(0).toUpperCase() + result.subject.slice(1)}
                          </Text>
                          <Text style={[styles.resultDate, { color: colors.textSecondary }]}>
                            {result.date.toLocaleDateString()}
                          </Text>
                        </View>
                      </View>
                      <View style={styles.scoreContainer}>
                        <Text 
                          style={[
                            styles.scoreText, 
                            { color: getScoreColor(result.score, result.totalQuestions) }
                          ]}
                        >
                          {result.score}/{result.totalQuestions}
                        </Text>
                        <Text style={[styles.percentageText, { color: colors.textSecondary }]}>
                          {Math.round((result.score / result.totalQuestions) * 100)}%
                        </Text>
                      </View>
                    </View>
                    <View style={styles.progressBarContainer}>
                      <View style={[styles.progressBarBackground, { backgroundColor: colors.border }]}>
                        <View 
                          style={[
                            styles.progressBarFill,
                            { 
                              width: `${(result.score / result.totalQuestions) * 100}%`,
                              backgroundColor: getScoreColor(result.score, result.totalQuestions)
                            }
                          ]}
                        />
                      </View>
                    </View>
                  </View>
                ))}
              </View>
            )}
          </View>
        </ScrollView>
      </LinearGradient>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gradient: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Theme.spacing.lg,
    paddingTop: Theme.spacing.lg,
    paddingBottom: Theme.spacing.md,
  },
  headerLeft: {
    flex: 1,
  },
  headerTitle: {
    fontSize: Theme.fontSize.xl,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: Theme.fontSize.sm,
  },
  logoutButton: {
    paddingHorizontal: Theme.spacing.md,
    paddingVertical: Theme.spacing.sm,
    borderWidth: 1,
    borderRadius: Theme.borderRadius.sm,
  },
  logoutText: {
    fontSize: Theme.fontSize.sm,
    fontWeight: '500',
  },
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: Theme.spacing.lg,
    marginBottom: Theme.spacing.xl,
    gap: Theme.spacing.md,
  },
  statCard: {
    flex: 1,
    borderRadius: Theme.borderRadius.lg,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  statGradient: {
    padding: Theme.spacing.lg,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: Theme.fontSize.xxl,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: Theme.spacing.xs,
  },
  statLabel: {
    fontSize: Theme.fontSize.sm,
    color: '#FFFFFF',
    textAlign: 'center',
    opacity: 0.9,
  },
  historyContainer: {
    paddingHorizontal: Theme.spacing.lg,
    marginBottom: Theme.spacing.xl,
  },
  historyTitle: {
    fontSize: Theme.fontSize.lg,
    fontWeight: '600',
    marginBottom: Theme.spacing.md,
  },
  loadingContainer: {
    alignItems: 'center',
    paddingVertical: Theme.spacing.xl,
  },
  loadingText: {
    fontSize: Theme.fontSize.md,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: Theme.spacing.xl * 2,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: Theme.spacing.lg,
  },
  emptyTitle: {
    fontSize: Theme.fontSize.lg,
    fontWeight: '600',
    marginBottom: Theme.spacing.sm,
  },
  emptySubtitle: {
    fontSize: Theme.fontSize.md,
    textAlign: 'center',
    marginBottom: Theme.spacing.xl,
    lineHeight: 22,
  },
  startQuizButton: {
    borderRadius: Theme.borderRadius.md,
    overflow: 'hidden',
  },
  startQuizGradient: {
    paddingHorizontal: Theme.spacing.xl,
    paddingVertical: Theme.spacing.md,
  },
  startQuizText: {
    color: '#FFFFFF',
    fontSize: Theme.fontSize.md,
    fontWeight: '600',
  },
  resultsList: {
    gap: Theme.spacing.md,
  },
  resultCard: {
    borderRadius: Theme.borderRadius.md,
    padding: Theme.spacing.lg,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  resultHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Theme.spacing.md,
  },
  subjectInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  subjectIcon: {
    fontSize: 24,
    marginRight: Theme.spacing.md,
  },
  subjectDetails: {
    flex: 1,
  },
  subjectName: {
    fontSize: Theme.fontSize.md,
    fontWeight: '600',
    marginBottom: 2,
  },
  resultDate: {
    fontSize: Theme.fontSize.sm,
  },
  scoreContainer: {
    alignItems: 'flex-end',
  },
  scoreText: {
    fontSize: Theme.fontSize.lg,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  percentageText: {
    fontSize: Theme.fontSize.sm,
  },
  progressBarContainer: {
    marginTop: Theme.spacing.sm,
  },
  progressBarBackground: {
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 3,
  },
});