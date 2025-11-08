import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
    Alert,
    Animated,
    Dimensions,
    Easing,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import ConfettiCannon from 'react-native-confetti-cannon';
import { Theme } from '../constants/theme';
import { useAuth } from '../contexts/AuthContext';
import BackButton from './BackButton';

const { width, height } = Dimensions.get('window');

export default function OnboardingScreen() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [selectedFeature, setSelectedFeature] = useState<string | null>(null);
  
  const { signIn, signUp } = useAuth();

  const features = [
    {
      id: 'subjects',
      icon: '📚',
      title: 'Academic Subjects',
      description: 'Test your knowledge in Math, Science, History, English and more core subjects with AI-generated questions.'
    },
    {
      id: 'ai',
      icon: '🤖',
      title: 'AI-Powered Questions',
      description: 'Get personalized, intelligent questions generated specifically for your learning level and progress.'
    },
    {
      id: 'progress',
      icon: '📊',
      title: 'Track Your Progress',
      description: 'Monitor your performance with detailed analytics, score history, and improvement tracking over time.'
    },
    {
      id: 'sports',
      icon: '⚽',
      title: 'Sports & Athletics',
      description: 'Challenge yourself with quizzes about various sports, athletes, records, and sporting events worldwide.'
    },
    {
      id: 'general',
      icon: '🌍',
      title: 'General Knowledge',
      description: 'Expand your horizons with diverse topics covering geography, culture, current affairs, and trivia.'
    },
    {
      id: 'entertainment',
      icon: '🎬',
      title: 'Entertainment',
      description: 'Test your knowledge of movies, music, TV shows, celebrities, and pop culture trends.'
    },
  ];

  // Animation refs
  const logoScale = useRef(new Animated.Value(0)).current;
  const logoRotation = useRef(new Animated.Value(0)).current;
  const logoGlow = useRef(new Animated.Value(0)).current;
  const formSlideUp = useRef(new Animated.Value(50)).current;
  const formOpacity = useRef(new Animated.Value(0)).current;
  const titleFade = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Logo entrance animation
    Animated.sequence([
      Animated.timing(logoScale, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
        easing: Easing.out(Easing.back(1.2)),
      }),
      Animated.timing(titleFade, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
    ]).start();

    // Form slide up animation
    Animated.parallel([
      Animated.timing(formSlideUp, {
        toValue: 0,
        duration: 800,
        delay: 400,
        useNativeDriver: true,
        easing: Easing.out(Easing.cubic),
      }),
      Animated.timing(formOpacity, {
        toValue: 1,
        duration: 600,
        delay: 600,
        useNativeDriver: true,
      }),
    ]).start();

    // Logo glow animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(logoGlow, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: true,
        }),
        Animated.timing(logoGlow, {
          toValue: 0,
          duration: 2000,
          useNativeDriver: true,
        }),
      ])
    ).start();

    // Logo rotation animation
    Animated.loop(
      Animated.timing(logoRotation, {
        toValue: 1,
        duration: 20000,
        useNativeDriver: true,
        easing: Easing.linear,
      })
    ).start();
  }, []);

  const handleAuth = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    if (!isLogin && password !== confirmPassword) {
      Alert.alert('Error', 'Passwords do not match');
      return;
    }

    setLoading(true);
    try {
      if (isLogin) {
        await signIn(email, password);
      } else {
        await signUp(email, password);
      }
      
      // Show confetti on success
      setShowConfetti(true);
      
      // Navigate after confetti
      setTimeout(() => {
        router.replace('/(tabs)');
      }, 2000);
    } catch (error: any) {
      Alert.alert('Error', error.message);
    } finally {
      setLoading(false);
    }
  };

  const rotateInterpolate = logoRotation.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const glowOpacity = logoGlow.interpolate({
    inputRange: [0, 1],
    outputRange: [0.3, 1],
  });

  return (
    <KeyboardAvoidingView 
      style={styles.container} 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <LinearGradient
        colors={['#FFFFFF', '#E6E6FA', '#D8BFD8', '#DDA0DD']}
        style={styles.gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        {/* Back Button */}
        <View style={styles.backButtonContainer}>
          <BackButton 
            onPress={() => router.replace('/')} 
            label="Back"
          />
        </View>

        {/* Confetti */}
        {showConfetti && (
          <ConfettiCannon
            count={200}
            origin={{ x: width / 2, y: height / 2 }}
            explosionSpeed={350}
            fallSpeed={3000}
            colors={['#9333EA', '#A855F7', '#C084FC', '#E9D5FF', '#FFFFFF']}
            autoStart={true}
            onAnimationEnd={() => setShowConfetti(false)}
          />
        )}

        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          {/* Header Section */}
          <View style={styles.header}>
            <Animated.View 
              style={[
                styles.iconContainer,
                {
                  transform: [
                    { scale: logoScale },
                    { rotate: rotateInterpolate },
                  ],
                },
              ]}
            >
              <Animated.View
                style={[
                  styles.glowContainer,
                  {
                    opacity: glowOpacity,
                  },
                ]}
              >
                <LinearGradient
                  colors={['#bd31e0ff', '#F8FAFC', '#FFFFFF']}
                  style={styles.iconGradient}
                >
                  <Text style={styles.iconText}>Q</Text>
                </LinearGradient>
              </Animated.View>
            </Animated.View>
            
            <Animated.Text 
              style={[
                styles.title,
                {
                  opacity: titleFade,
                },
              ]}
            >
              Quzzify
            </Animated.Text>
            
            <Animated.Text 
              style={[
                styles.subtitle,
                {
                  opacity: titleFade,
                },
              ]}
            >
              Test your knowledge with fun and engaging quizzes ✨
            </Animated.Text>
          </View>

          {/* Auth Form */}
          <Animated.View 
            style={[
              styles.formContainer,
              {
                transform: [{ translateY: formSlideUp }],
                opacity: formOpacity,
              },
            ]}
          >
            <View style={styles.tabContainer}>
              <TouchableOpacity
                style={[styles.tab, isLogin && styles.activeTab]}
                onPress={() => setIsLogin(true)}
              >
                <Text style={[styles.tabText, isLogin && styles.activeTabText]}>
                  Sign In
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.tab, !isLogin && styles.activeTab]}
                onPress={() => setIsLogin(false)}
              >
                <Text style={[styles.tabText, !isLogin && styles.activeTabText]}>
                  Sign Up
                </Text>
              </TouchableOpacity>
            </View>

            <View style={styles.form}>
              <View style={styles.inputContainer}>
                <TextInput
                  style={styles.input}
                  placeholder="Email"
                  placeholderTextColor="rgba(124, 11, 172, 0.6)"
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
              </View>

              <View style={styles.inputContainer}>
                <TextInput
                  style={styles.input}
                  placeholder="Password"
                  placeholderTextColor="rgba(124, 11, 172, 0.6)"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry
                />
              </View>

              {!isLogin && (
                <View style={styles.inputContainer}>
                  <TextInput
                    style={styles.input}
                    placeholder="Confirm Password"
                    placeholderTextColor="rgba(124, 11, 172, 0.6)"
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                    secureTextEntry
                  />
                </View>
              )}

              <TouchableOpacity
                style={[styles.button, loading && styles.buttonDisabled]}
                onPress={handleAuth}
                disabled={loading}
                activeOpacity={0.8}
              >
                <LinearGradient
                  colors={['#FFFFFF', '#F8FAFC']}
                  style={styles.buttonGradient}
                >
                  <Text style={styles.buttonText}>
                    {loading ? 'Please wait...' : isLogin ? 'Sign In' : 'Sign Up'}
                  </Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </Animated.View>

          {/* Features */}
          <Animated.View 
            style={[
              styles.featuresContainer,
              {
                opacity: formOpacity,
              },
            ]}
          >
            {features.map((feature, index) => (
              <TouchableOpacity
                key={feature.id}
                style={[
                  styles.feature,
                  selectedFeature === feature.id && styles.featureSelected,
                ]}
                onPress={() => setSelectedFeature(selectedFeature === feature.id ? null : feature.id)}
                activeOpacity={0.8}
              >
                <View style={[
                  styles.featureIcon,
                  selectedFeature === feature.id && styles.featureIconSelected,
                ]}>
                  <Text style={styles.featureIconText}>{feature.icon}</Text>
                </View>
                <View style={styles.featureContent}>
                  <Text style={[
                    styles.featureTitle,
                    selectedFeature === feature.id && styles.featureTitleSelected,
                  ]}>
                    {feature.title}
                  </Text>
                  {selectedFeature === feature.id && (
                    <Text style={styles.featureDescription}>
                      {feature.description}
                    </Text>
                  )}
                </View>
              </TouchableOpacity>
            ))}
          </Animated.View>
        </ScrollView>
      </LinearGradient>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gradient: {
    flex: 1,
    position: 'relative',
  },
  backButtonContainer: {
    position: 'absolute',
    top: 50,
    left: 20,
    zIndex: 10,
  },
  scrollContent: {
    flexGrow: 1,
    padding: Theme.spacing.lg,
    justifyContent: 'center',
    minHeight: height,
  },
  header: {
    alignItems: 'center',
    marginBottom: Theme.spacing.xl * 2,
  },
  iconContainer: {
    marginBottom: Theme.spacing.lg,
  },
  glowContainer: {
    shadowColor: '#6B46C1',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 20,
    elevation: 20,
  },
  iconGradient: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#7C3AED',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.8,
    shadowRadius: 15,
    elevation: 15,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  iconText: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#a466eaff',
    textShadowColor: 'rgba(102, 126, 234, 0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  title: {
    fontSize: Theme.fontSize.xxl + 8,
    fontWeight: 'bold',
    color: '#4B0082',
    marginBottom: Theme.spacing.sm,
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  subtitle: {
    fontSize: Theme.fontSize.md,
    color: '#5B21B6',
    textAlign: 'center',
    lineHeight: 24,
    textShadowColor: 'rgba(0, 0, 0, 0.2)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  formContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: Theme.borderRadius.xl,
    padding: Theme.spacing.lg,
    marginBottom: Theme.spacing.xl,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    shadowColor: 'rgba(0, 0, 0, 0.1)',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
    backdropFilter: 'blur(20px)',
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: Theme.borderRadius.md,
    padding: 4,
    marginBottom: Theme.spacing.lg,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  tab: {
    flex: 1,
    paddingVertical: Theme.spacing.sm,
    alignItems: 'center',
    borderRadius: Theme.borderRadius.sm,
  },
  activeTab: {
    backgroundColor: 'rgba(195, 19, 218, 0.84)',
    shadowColor: '#ffffffff',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 10,
    elevation: 6,
  },
  tabText: {
    fontSize: Theme.fontSize.md,
    fontWeight: '500',
    color: 'rgba(18, 0, 0, 0.7)',
  },
  activeTabText: {
    color: '#FFFFFF',
    fontWeight: '600',
    textShadowColor: 'rgba(255, 255, 255, 0.5)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 8,
  },
  form: {
    gap: Theme.spacing.md,
  },
  inputContainer: {
    marginBottom: Theme.spacing.sm,
  },
  input: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: Theme.borderRadius.md,
    padding: Theme.spacing.md,
    fontSize: Theme.fontSize.md,
    color: '#FFFFFF',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  button: {
    marginTop: Theme.spacing.md,
    borderRadius: Theme.borderRadius.md,
    overflow: 'hidden',
    shadowColor: '#FFFFFF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.9,
    shadowRadius: 15,
    elevation: 12,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonGradient: {
    paddingVertical: Theme.spacing.md,
    alignItems: 'center',
  },
  buttonText: {
    color: '#667eea',
    fontSize: Theme.fontSize.md,
    fontWeight: '600',
  },
  featuresContainer: {
    gap: Theme.spacing.sm,
    marginTop: Theme.spacing.lg,
  },
  feature: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: Theme.borderRadius.md,
    padding: Theme.spacing.md,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    shadowColor: '#560a63e6',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.6,
    shadowRadius: 8,
    elevation: 5,
  },
  featureSelected: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderColor: 'rgba(255, 255, 255, 0.4)',
    shadowColor: '#6B46C1',
    shadowOpacity: 0.9,
    shadowRadius: 15,
    elevation: 10,
  },
  featureIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Theme.spacing.md,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  featureIconSelected: {
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    shadowColor: '#8B5CF6',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 10,
    elevation: 8,
  },
  featureIconText: {
    fontSize: 24,
  },
  featureContent: {
    flex: 1,
  },
  featureTitle: {
    fontSize: Theme.fontSize.sm,
    color: '#4B0082',
    fontWeight: '600',
    textShadowColor: 'rgba(0, 0, 0, 0.2)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  featureTitleSelected: {
    color: '#FFFFFF',
    fontSize: Theme.fontSize.md,
  },
  featureDescription: {
    fontSize: Theme.fontSize.xs,
    color: '#5B21B6',
    marginTop: Theme.spacing.xs,
    lineHeight: 16,
    textShadowColor: 'rgba(0, 0, 0, 0.2)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  featureText: {
    fontSize: Theme.fontSize.sm,
    color: '#4B0082',
    textAlign: 'center',
    fontWeight: '500',
    textShadowColor: 'rgba(0, 0, 0, 0.2)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
});