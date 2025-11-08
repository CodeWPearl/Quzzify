import { User, createUserWithEmailAndPassword, onAuthStateChanged, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { auth, db } from '../config/firebase';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  hasSeenLanding: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  markLandingAsSeen: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [hasSeenLanding, setHasSeenLanding] = useState(false);

  useEffect(() => {
    // Check if user has seen landing page
    const checkLandingStatus = async () => {
      try {
        const seen = await AsyncStorage.getItem('hasSeenLanding');
        setHasSeenLanding(seen === 'true');
      } catch (error) {
        console.error('Error checking landing status:', error);
      }
    };

    checkLandingStatus();

    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const signIn = async (email: string, password: string) => {
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (error) {
      throw error;
    }
  };

  const signUp = async (email: string, password: string) => {
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      
      // Create user document in Firestore
      await setDoc(doc(db, 'users', userCredential.user.uid), {
        email: userCredential.user.email,
        createdAt: serverTimestamp(),
      });

      // Create initial user profile
      await setDoc(doc(db, 'userProfiles', userCredential.user.uid), {
        displayName: userCredential.user.email?.split('@')[0] || 'User',
        bio: '',
        avatarColor: '#8B5CF6',
        preferredSubjects: [],
        notificationsEnabled: true,
        createdAt: serverTimestamp(),
      });
    } catch (error) {
      throw error;
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      throw error;
    }
  };

  const markLandingAsSeen = async () => {
    try {
      await AsyncStorage.setItem('hasSeenLanding', 'true');
      setHasSeenLanding(true);
    } catch (error) {
      console.error('Error marking landing as seen:', error);
    }
  };

  const value = {
    user,
    loading,
    hasSeenLanding,
    signIn,
    signUp,
    logout,
    markLandingAsSeen,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};