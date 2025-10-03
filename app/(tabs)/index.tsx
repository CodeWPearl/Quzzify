import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, Theme } from '@/constants/theme';
import { useAuth } from '@/contexts/AuthContext';
import { router } from 'expo-router';

const subjects = [
  { id: 'science', name: 'Science', icon: '🧪', color: '#10B981' },
  { id: 'math', name: 'Mathematics', icon: '📐', color: '#3B82F6' },
  { id: 'history', name: 'History', icon: '📚', color: '#F59E0B' },
  { id: 'english', name: 'English', icon: '📝', color: '#EF4444' },
];

export default function HomeScreen() {
  const { user, loading } = useAuth();

  useEffect(() => {
    if (!loading && !user) {
      router.replace('/onboarding');
    }
  }, [user, loading]);

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!user) {
    return null;
  }

  const handleSubjectPress = (subjectId: string) => {
    router.push(`/quiz/${subjectId}`);
  };

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient
        colors={['#FFFFFF', '#F8F9FA']}
        style={styles.gradient}
      >
        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.welcomeContainer}>
              <Text style={styles.welcomeText}>Welcome back!</Text>
              <Text style={styles.emailText}>{user.email}</Text>
            </View>
            <View style={styles.iconContainer}>
              <LinearGradient
                colors={[Colors.light.primary, Colors.light.secondary]}
                style={styles.profileIcon}
              >
                <Text style={styles.profileIconText}>
                  {user.email?.charAt(0).toUpperCase()}
                </Text>
              </LinearGradient>
            </View>
          </View>

          {/* Title */}
          <View style={styles.titleContainer}>
            <Text style={styles.title}>Choose Your Subject</Text>
            <Text style={styles.subtitle}>Test your knowledge and improve your skills</Text>
          </View>

          {/* Subject Cards */}
          <View style={styles.subjectsGrid}>
            {subjects.map((subject, index) => (
              <TouchableOpacity
                key={subject.id}
                style={[
                  styles.subjectCard,
                  index % 2 === 0 ? styles.leftCard : styles.rightCard
                ]}
                onPress={() => handleSubjectPress(subject.id)}
                activeOpacity={0.8}
              >
                <LinearGradient
                  colors={['#FFFFFF', '#F8F9FA']}
                  style={styles.cardGradient}
                >
                  <View style={[styles.subjectIconContainer, { backgroundColor: subject.color + '20' }]}>
                    <Text style={styles.subjectIcon}>{subject.icon}</Text>
                  </View>
                  <Text style={styles.subjectName}>{subject.name}</Text>
                  <View style={[styles.colorIndicator, { backgroundColor: subject.color }]} />
                </LinearGradient>
              </TouchableOpacity>
            ))}
          </View>

          {/* Stats Section */}
          <View style={styles.statsContainer}>
            <Text style={styles.statsTitle}>Quick Stats</Text>
            <View style={styles.statsGrid}>
              <View style={styles.statCard}>
                <Text style={styles.statNumber}>0</Text>
                <Text style={styles.statLabel}>Quizzes Taken</Text>
              </View>
              <View style={styles.statCard}>
                <Text style={styles.statNumber}>0%</Text>
                <Text style={styles.statLabel}>Average Score</Text>
              </View>
            </View>
          </View>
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
  scrollView: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: Theme.fontSize.md,
    color: Colors.light.textSecondary,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Theme.spacing.lg,
    paddingTop: Theme.spacing.lg,
    paddingBottom: Theme.spacing.md,
  },
  welcomeContainer: {
    flex: 1,
  },
  welcomeText: {
    fontSize: Theme.fontSize.xl,
    fontWeight: 'bold',
    color: Colors.light.text,
    marginBottom: 4,
  },
  emailText: {
    fontSize: Theme.fontSize.sm,
    color: Colors.light.textSecondary,
  },
  iconContainer: {
    marginLeft: Theme.spacing.md,
  },
  profileIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: Colors.light.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  profileIconText: {
    fontSize: Theme.fontSize.lg,
    fontWeight: 'bold',
    color: Colors.light.background,
  },
  titleContainer: {
    paddingHorizontal: Theme.spacing.lg,
    marginBottom: Theme.spacing.xl,
  },
  title: {
    fontSize: Theme.fontSize.xxl,
    fontWeight: 'bold',
    color: Colors.light.text,
    marginBottom: Theme.spacing.sm,
  },
  subtitle: {
    fontSize: Theme.fontSize.md,
    color: Colors.light.textSecondary,
    lineHeight: 22,
  },
  subjectsGrid: {
    paddingHorizontal: Theme.spacing.lg,
    marginBottom: Theme.spacing.xl,
  },
  subjectCard: {
    marginBottom: Theme.spacing.md,
    borderRadius: Theme.borderRadius.lg,
    overflow: 'hidden',
    shadowColor: Colors.light.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  leftCard: {
    marginRight: Theme.spacing.sm,
  },
  rightCard: {
    marginLeft: Theme.spacing.sm,
  },
  cardGradient: {
    padding: Theme.spacing.lg,
    minHeight: 120,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  subjectIconContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Theme.spacing.md,
  },
  subjectIcon: {
    fontSize: 28,
  },
  subjectName: {
    fontSize: Theme.fontSize.lg,
    fontWeight: '600',
    color: Colors.light.text,
    textAlign: 'center',
  },
  colorIndicator: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 4,
  },
  statsContainer: {
    paddingHorizontal: Theme.spacing.lg,
    marginBottom: Theme.spacing.xl,
  },
  statsTitle: {
    fontSize: Theme.fontSize.lg,
    fontWeight: '600',
    color: Colors.light.text,
    marginBottom: Theme.spacing.md,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: Theme.spacing.md,
  },
  statCard: {
    flex: 1,
    backgroundColor: Colors.light.background,
    padding: Theme.spacing.lg,
    borderRadius: Theme.borderRadius.md,
    alignItems: 'center',
    shadowColor: Colors.light.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  statNumber: {
    fontSize: Theme.fontSize.xl,
    fontWeight: 'bold',
    color: Colors.light.primary,
    marginBottom: Theme.spacing.xs,
  },
  statLabel: {
    fontSize: Theme.fontSize.sm,
    color: Colors.light.textSecondary,
    textAlign: 'center',
  },
});
