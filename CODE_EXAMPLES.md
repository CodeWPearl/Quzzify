# 💡 **Real Code Examples from Your App**

Let me show you exactly how the concepts work with your actual code!

## 🏠 **Home Screen Code Walkthrough**

**📁 app/(tabs)/index.tsx (Home Screen)**

```tsx
// 1. IMPORTS - Getting tools we need
import React, { useEffect } from 'react';      // React basics
import { View, Text, StyleSheet } from 'react-native';  // UI components
import { useAuth } from '@/contexts/AuthContext';        // Get user login info
import { router } from 'expo-router';                   // Navigation tool

// 2. DATA - List of quiz subjects
const subjects = [
  { id: 'science', name: 'Science', icon: '🧪', color: '#10B981' },
  { id: 'math', name: 'Mathematics', icon: '📐', color: '#3B82F6' },
  // ... more subjects
];

// 3. MAIN COMPONENT - The actual screen
export default function HomeScreen() {
  // 4. GET USER INFO - From our AuthContext
  const { user, loading } = useAuth();  // Is someone logged in?

  // 5. CHECK LOGIN STATUS - Redirect if not logged in
  useEffect(() => {
    if (!loading && !user) {           // If finished loading AND no user
      router.replace('/onboarding');   // Go to login screen
    }
  }, [user, loading]);                 // Run when user or loading changes

  // 6. LOADING STATE - Show spinner while checking login
  if (loading) {
    return <Text>Loading...</Text>;
  }

  // 7. NOT LOGGED IN - Show nothing (will redirect)
  if (!user) {
    return null;
  }

  // 8. NAVIGATION FUNCTION - What happens when user taps subject
  const handleSubjectPress = (subjectId: string) => {
    router.push(`/quiz/${subjectId}`);  // Go to quiz screen for that subject
  };

  // 9. RENDER UI - What user sees
  return (
    <View>
      <Text>Welcome back, {user.email}!</Text>  {/* Show user's email */}
      
      {/* Loop through subjects and create cards */}
      {subjects.map((subject) => (
        <TouchableOpacity 
          key={subject.id}
          onPress={() => handleSubjectPress(subject.id)}  {/* Go to quiz */}
        >
          <Text>{subject.icon}</Text>
          <Text>{subject.name}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}
```

**What each part does:**

1. **Imports**: Get all the tools we need
2. **Data**: Define the 4 quiz subjects
3. **useAuth()**: Get current user info from AuthContext
4. **useEffect()**: Check if user is logged in when screen loads
5. **Loading check**: Show "Loading..." while Firebase checks login
6. **User check**: Redirect to login if no user found
7. **handleSubjectPress()**: Function that runs when user taps a subject card
8. **UI Render**: Display welcome message and subject cards

---

## 🔄 **Navigation in Action**

### **How User Moves Through App**

```
🚪 Onboarding Screen
    ↓ (user logs in)
🏠 Home Screen 
    ↓ (user taps "Science")
🧠 Quiz Screen (/quiz/science)
    ↓ (user finishes quiz)  
📊 Dashboard Screen (to see results)
```

### **Navigation Code Examples**

**Going TO a screen:**
```tsx
router.push('/quiz/science');     // Go to Science quiz
router.push('/quiz/math');        // Go to Math quiz
router.replace('/onboarding');    // Go to login (replace current screen)
```

**Getting data FROM navigation:**
```tsx
// In quiz/[subject].tsx
const { subject } = useLocalSearchParams();  // Gets "science", "math", etc.
```

---

## 🔥 **Firebase Data Flow Examples**

### **Saving Quiz Results**

**📁 app/quiz/[subject].tsx (Quiz Screen)**
```tsx
const finishQuiz = async () => {
  try {
    // Save quiz result to Firebase
    await addDoc(collection(db, 'quizResults'), {
      userId: user.uid,           // Who took the quiz
      subject: subject,           // What subject (science, math, etc.)
      score: score,               // How many correct
      totalQuestions: questions.length,  // Total questions
      date: serverTimestamp(),    // When they took it
    });
    
    setShowResult(true);          // Show results screen
  } catch (error) {
    Alert.alert('Error', 'Failed to save quiz result');
  }
};
```

### **Loading Quiz History**

**📁 app/(tabs)/dashboard.tsx (Dashboard Screen)**
```tsx
useEffect(() => {
  if (!user) return;  // Don't load if no user

  // Create a query to get user's quiz results
  const q = query(
    collection(db, 'quizResults'),           // From quizResults table
    where('userId', '==', user.uid),        // Only this user's results
    orderBy('date', 'desc')                 // Newest first
  );

  // Listen for real-time updates
  const unsubscribe = onSnapshot(q, (snapshot) => {
    const results = [];
    snapshot.forEach((doc) => {
      results.push({
        id: doc.id,
        ...doc.data()
      });
    });
    setQuizResults(results);  // Update state with new data
  });

  return () => unsubscribe();  // Cleanup when component unmounts
}, [user]);
```

**What this does:**
1. **Query**: Ask Firebase for this user's quiz results
2. **Real-time**: Listen for changes (if user takes quiz in another tab)
3. **Update UI**: When data changes, automatically update the screen
4. **Cleanup**: Stop listening when user leaves screen

---

## 🎨 **Styling System**

Your app uses a **centralized theme system**:

**📁 constants/theme.ts**
```tsx
export const Colors = {
  light: {
    primary: '#6A0DAD',        // Royal Purple
    secondary: '#9D4EDD',      // Accent Purple  
    background: '#FFFFFF',     // White
    text: '#1A1A1A',          // Dark text
    // ... more colors
  }
};

export const Theme = {
  spacing: {
    sm: 8,
    md: 16,
    lg: 24,
  },
  borderRadius: {
    sm: 8,
    md: 12,
    lg: 16,
  }
};
```

**Using in components:**
```tsx
const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.light.background,
    borderRadius: Theme.borderRadius.lg,
    padding: Theme.spacing.md,
  }
});
```

---

## 🛡️ **Error Handling Patterns**

### **Authentication Errors**
```tsx
const signIn = async (email, password) => {
  try {
    await signInWithEmailAndPassword(auth, email, password);
    router.replace('/(tabs)');  // Success: go to home
  } catch (error) {
    Alert.alert('Error', error.message);  // Show error to user
  }
};
```

### **Loading States**
```tsx
const [loading, setLoading] = useState(true);

// Show loading spinner
if (loading) {
  return <ActivityIndicator size="large" />;
}

// Show actual content
return <ActualContent />;
```

### **Empty States**
```tsx
// No quiz results yet
if (quizResults.length === 0) {
  return (
    <View>
      <Text>No quizzes yet</Text>
      <Button title="Take your first quiz" />
    </View>
  );
}
```

---

## 🔧 **Development Workflow**

### **1. Starting Development**
```bash
cd Quzzify
npm start
```

### **2. Testing on Device**
- **Phone**: Install Expo Go app, scan QR code
- **Emulator**: Press 'a' for Android, 'i' for iOS
- **Web**: Press 'w' for web browser

### **3. Making Changes**
1. Edit any file
2. Save (Ctrl+S)
3. App automatically reloads with changes
4. No need to restart server!

### **4. Debugging**
```bash
# In terminal while app is running:
j  # Open debugger
r  # Reload app
m  # Show developer menu
```

---

## 🌟 **Key Takeaways for Beginners**

### **React Native Concepts**
- **Components**: Reusable UI pieces (like LEGO blocks)
- **Props**: Data passed to components
- **State**: Data that can change (useState)
- **Effects**: Code that runs when things change (useEffect)

### **Firebase Concepts**
- **Authentication**: Login/signup system
- **Firestore**: Real-time database
- **Real-time listeners**: UI updates when data changes

### **Navigation Concepts**
- **File-based routing**: File name = screen URL
- **Stack navigation**: Screens stack on top of each other
- **Tab navigation**: Bottom tabs for main sections

### **Best Practices**
- **Separation of concerns**: Keep UI and logic separate
- **Error handling**: Always handle what can go wrong
- **Loading states**: Show users when something is happening
- **Security**: Keep API keys in environment variables

Your app is a **professional-grade** React Native application that follows all modern best practices! 🎉

## 📚 **Next Steps to Learn More**

1. **React Native Docs**: https://reactnative.dev/
2. **Expo Docs**: https://docs.expo.dev/
3. **Firebase Docs**: https://firebase.google.com/docs
4. **TypeScript**: https://www.typescriptlang.org/docs/

**Practice Ideas:**
- Add a new subject to the quiz
- Change the app colors in theme.ts
- Add a new screen (like a profile page)
- Modify the quiz questions

You're ready to become a React Native developer! 🚀