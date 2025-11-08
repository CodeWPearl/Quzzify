import { db } from '@/config/firebase';
import { quizCategories } from '@/constants/quizCategories';
import { Colors, Theme } from '@/constants/theme';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { collection, onSnapshot, query, where } from 'firebase/firestore';
import React, { useEffect, useRef, useState } from 'react';
import {
    Animated,
    Pressable,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import ProfilePage from '../../components/ProfilePage';

export default function HomeScreen() {
  const { user, loading } = useAuth();
  const { theme, isDark } = useTheme();
  const [showProfile, setShowProfile] = useState(false);
  const [quizCount, setQuizCount] = useState(0);
  const [avgScore, setAvgScore] = useState(0);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [hoveredItem, setHoveredItem] = useState<string | null>(null);

  const colors = isDark ? Colors.dark : Colors.light;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Don't auto-redirect - let the START button control navigation
    if (!loading && user) {
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }).start();
      
      loadUserStats();
    }
  }, [user, loading]);

  const loadUserStats = () => {
    if (!user) return;

    const q = query(
      collection(db, 'quizResults'),
      where('userId', '==', user.uid)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const results: any[] = [];
      snapshot.forEach((doc) => {
        results.push(doc.data());
      });

      setQuizCount(results.length);

      if (results.length > 0) {
        const totalPercentage = results.reduce((acc, result) => 
          acc + (result.score / result.totalQuestions) * 100, 0
        );
        setAvgScore(Math.round(totalPercentage / results.length));
      } else {
        setAvgScore(0);
      }
    });

    return () => unsubscribe();
  };

  const handleSubcategoryPress = (subcategoryId: string) => {
    router.push(`/quiz/${subcategoryId}`);
  };

  const handleCategoryToggle = (categoryId: string) => {
    setSelectedCategory(selectedCategory === categoryId ? null : categoryId);
  };

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.loadingContainer}>
          <Text style={[styles.loadingText, { color: colors.textSecondary }]}>Loading...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <LinearGradient
        colors={isDark 
          ? ['#0f172a', '#1e293b', '#1F2937'] 
          : ['#dbeafe', '#bfdbfe', '#FFFFFF']
        }
        style={styles.gradient}
      >
        {/* Navigation Bar */}
        <Animated.View style={[styles.navbar, { opacity: fadeAnim }]}>
          <TouchableOpacity 
            style={[styles.navButton, styles.backButton]}
            onPress={() => router.replace('/onboarding')}
          >
            <LinearGradient
              colors={['rgba(255, 255, 255, 0.2)', 'rgba(255, 255, 255, 0.1)']}
              style={styles.navButtonGradient}
            >
              <Text style={styles.navButtonText}>← Back</Text>
            </LinearGradient>
          </TouchableOpacity>
          
          <View style={styles.navCenter}>
            <Text style={[styles.navTitle, { color: colors.text }]}>Quzzify</Text>
          </View>
          
          <TouchableOpacity 
            style={styles.profileButtonWrapper}
            onPress={() => setShowProfile(true)}
          >
            <LinearGradient
              colors={isDark 
                ? [Colors.dark.primary, Colors.dark.secondary] 
                : ['#0f172a', '#1e293b']
              }
              style={styles.profileButton}
            >
              <Text style={styles.profileButtonText}>
                {user.email?.charAt(0).toUpperCase()}
              </Text>
            </LinearGradient>
          </TouchableOpacity>
        </Animated.View>

        <ScrollView 
          style={styles.scrollView} 
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {/* Welcome Section - Centered */}
          <Animated.View style={[styles.welcomeSection, { opacity: fadeAnim }]}>
            <LinearGradient
              colors={isDark 
                ? ['rgba(139, 92, 246, 0.2)', 'rgba(139, 92, 246, 0.1)']
                : ['rgba(15, 23, 42, 0.1)', 'rgba(15, 23, 42, 0.05)']
              }
              style={styles.welcomeCard}
            >
              <Text style={[styles.welcomeText, { color: colors.text }]}>
                Welcome back! 👋
              </Text>
              <Text style={[styles.emailText, { color: colors.textSecondary }]}>
                {user.email}
              </Text>
            </LinearGradient>
          </Animated.View>

          {/* Stats Cards */}
          <Animated.View style={[styles.statsContainer, { opacity: fadeAnim }]}>
            <View style={styles.statCard}>
              <LinearGradient
                colors={isDark 
                  ? [Colors.dark.primary, Colors.dark.secondary] 
                  : ['#0f172a', '#1e293b']
                }
                style={styles.statGradient}
              >
                <Text style={styles.statNumber}>{quizCount}</Text>
                <Text style={styles.statLabel}>Quizzes Taken</Text>
              </LinearGradient>
            </View>
            <View style={styles.statCard}>
              <LinearGradient
                colors={['#10B981', '#34D399']}
                style={styles.statGradient}
              >
                <Text style={styles.statNumber}>{avgScore}%</Text>
                <Text style={styles.statLabel}>Average Score</Text>
              </LinearGradient>
            </View>
          </Animated.View>

          {/* Categories */}
          <Animated.View style={[styles.categoriesContainer, { opacity: fadeAnim }]}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Choose Your Category
            </Text>
            
            {quizCategories.map((category) => (
              <View key={category.id} style={styles.categoryBlock}>
                {/* Category Header */}
                <TouchableOpacity
                  style={[
                    styles.categoryHeader,
                    { 
                      backgroundColor: colors.surface,
                      borderColor: selectedCategory === category.id 
                        ? (isDark ? category.darkColor : category.color)
                        : colors.border,
                    }
                  ]}
                  onPress={() => handleCategoryToggle(category.id)}
                  activeOpacity={0.8}
                >
                  <LinearGradient
                    colors={[
                      (isDark ? category.darkColor : category.color) + '20',
                      (isDark ? category.darkColor : category.color) + '10',
                    ]}
                    style={styles.categoryIconContainer}
                  >
                    <Text style={styles.categoryIcon}>{category.icon}</Text>
                  </LinearGradient>
                  <Text style={[styles.categoryName, { color: colors.text }]}>
                    {category.name}
                  </Text>
                  <Text style={[styles.expandIcon, { color: colors.textSecondary }]}>
                    {selectedCategory === category.id ? '▼' : '▶'}
                  </Text>
                </TouchableOpacity>

                {/* Subcategories */}
                {selectedCategory === category.id && (
                  <View style={styles.subcategoriesGrid}>
                    {category.subcategories.map((subcategory) => (
                      <Pressable
                        key={subcategory.id}
                        style={[
                          styles.subcategoryCard,
                          {
                            backgroundColor: colors.surface,
                            borderColor: hoveredItem === subcategory.id
                              ? (isDark ? subcategory.darkColor : subcategory.color)
                              : colors.border,
                          }
                        ]}
                        onPress={() => handleSubcategoryPress(subcategory.id)}
                        onPressIn={() => setHoveredItem(subcategory.id)}
                        onPressOut={() => setHoveredItem(null)}
                      >
                        <LinearGradient
                          colors={[
                            (isDark ? subcategory.darkColor : subcategory.color) + '30',
                            (isDark ? subcategory.darkColor : subcategory.color) + '15',
                          ]}
                          style={styles.subcategoryContent}
                        >
                          <View style={[
                            styles.subcategoryIconContainer,
                            { backgroundColor: (isDark ? subcategory.darkColor : subcategory.color) + '40' }
                          ]}>
                            <Text style={styles.subcategoryIcon}>{subcategory.icon}</Text>
                          </View>
                          <Text style={[styles.subcategoryName, { color: colors.text }]}>
                            {subcategory.name}
                          </Text>
                          <View style={[
                            styles.colorIndicator,
                            { backgroundColor: isDark ? subcategory.darkColor : subcategory.color }
                          ]} />
                        </LinearGradient>
                      </Pressable>
                    ))}
                  </View>
                )}
              </View>
            ))}
          </Animated.View>
        </ScrollView>

        {/* Profile Modal */}
        <ProfilePage 
          visible={showProfile}
          onClose={() => setShowProfile(false)}
        />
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
  navbar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Theme.spacing.lg,
    paddingVertical: Theme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  navButton: {
    width: 80,
  },
  backButton: {
    borderRadius: Theme.borderRadius.md,
    overflow: 'hidden',
    shadowColor: 'rgba(255, 255, 255, 0.5)',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 8,
    elevation: 6,
  },
  navButtonGradient: {
    paddingHorizontal: Theme.spacing.md,
    paddingVertical: Theme.spacing.sm,
    borderRadius: Theme.borderRadius.md,
  },
  navButtonText: {
    color: '#FFFFFF',
    fontSize: Theme.fontSize.sm,
    fontWeight: '600',
  },
  navCenter: {
    flex: 1,
    alignItems: 'center',
  },
  navTitle: {
    fontSize: Theme.fontSize.xl,
    fontWeight: 'bold',
  },
  profileButtonWrapper: {
    width: 80,
    alignItems: 'flex-end',
  },
  profileButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: 'rgba(139, 92, 246, 0.8)',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 12,
    elevation: 8,
  },
  profileButtonText: {
    fontSize: Theme.fontSize.md,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: Theme.spacing.xl,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: Theme.fontSize.md,
  },
  welcomeSection: {
    paddingHorizontal: Theme.spacing.lg,
    paddingTop: Theme.spacing.lg,
    paddingBottom: Theme.spacing.md,
  },
  welcomeCard: {
    padding: Theme.spacing.lg,
    borderRadius: Theme.borderRadius.lg,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  welcomeText: {
    fontSize: Theme.fontSize.xl,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  emailText: {
    fontSize: Theme.fontSize.sm,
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
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 6,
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
    opacity: 0.95,
  },
  categoriesContainer: {
    paddingHorizontal: Theme.spacing.lg,
    gap: Theme.spacing.lg,
  },
  sectionTitle: {
    fontSize: Theme.fontSize.xl,
    fontWeight: 'bold',
    marginBottom: Theme.spacing.md,
    textAlign: 'center',
  },
  categoryBlock: {
    marginBottom: Theme.spacing.md,
  },
  categoryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Theme.spacing.md,
    borderRadius: Theme.borderRadius.lg,
    borderWidth: 2,
    shadowColor: '#3b82f6',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.7,
    shadowRadius: 15,
    elevation: 8,
  },
  categoryIconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Theme.spacing.md,
    shadowColor: '#FFF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 10,
    elevation: 6,
  },
  categoryIcon: {
    fontSize: 28,
  },
  categoryName: {
    flex: 1,
    fontSize: Theme.fontSize.lg,
    fontWeight: '600',
  },
  expandIcon: {
    fontSize: Theme.fontSize.md,
    marginLeft: Theme.spacing.sm,
  },
  subcategoriesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Theme.spacing.sm,
    paddingTop: Theme.spacing.md,
    paddingLeft: Theme.spacing.md,
  },
  subcategoryCard: {
    width: '47%',
    borderRadius: Theme.borderRadius.lg,
    overflow: 'hidden',
    borderWidth: 2,
    shadowColor: '#3b82f6',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 12,
    elevation: 8,
  },
  subcategoryContent: {
    padding: Theme.spacing.md,
    minHeight: 100,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  subcategoryIconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Theme.spacing.sm,
    shadowColor: '#FFF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 8,
    elevation: 5,
  },
  subcategoryIcon: {
    fontSize: 28,
  },
  subcategoryName: {
    fontSize: Theme.fontSize.sm,
    fontWeight: '600',
    textAlign: 'center',
  },
  colorIndicator: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 4,
  },
});
