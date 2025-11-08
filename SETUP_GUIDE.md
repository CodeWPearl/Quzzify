# Quzzify - Setup & Run Instructions

## 🎉 What's Been Created

I've completely transformed your quiz app with these new files and updates:

### New Files Created:
1. **components/LandingPage.tsx** - Beautiful landing page with navy blue gradient
2. **components/ProfilePage.tsx** - Complete profile management modal
3. **contexts/ThemeContext.tsx** - Dark/light mode management
4. **app/index.tsx** - Landing page route
5. **FEATURES_GUIDE.md** - Complete documentation

### Updated Files:
1. **app/(tabs)/index.tsx** - Enhanced subject selection with navigation & animations
2. **app/(tabs)/dashboard.tsx** - Dark mode support & improved UI
3. **app/_layout.tsx** - Added ThemeProvider & landing page route
4. **contexts/AuthContext.tsx** - Auto profile creation on signup

## 🚀 How to Run

### 1. Install Dependencies (if needed)
```powershell
npm install
```

### 2. Set Up Firebase
Make sure you have a `.env` file with your Firebase credentials:
```
EXPO_PUBLIC_FIREBASE_API_KEY=your_api_key
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=your_auth_domain
EXPO_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=your_storage_bucket
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
EXPO_PUBLIC_FIREBASE_APP_ID=your_app_id
EXPO_PUBLIC_FIREBASE_MEASUREMENT_ID=your_measurement_id
```

### 3. Configure Firebase Firestore Rules
In your Firebase Console, add these security rules:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    match /userProfiles/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    match /quizResults/{resultId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && request.resource.data.userId == request.auth.uid;
    }
  }
}
```

### 4. Start the App
```powershell
npm start
```

Then press:
- `a` for Android
- `i` for iOS
- `w` for Web

## 🎯 App Flow

1. **Landing Page**: Users see a beautiful navy blue gradient page with animated elements
2. **Sign Up/Login**: Click "Get Started" → Sign up or login
3. **Subject Selection**: 
   - See personalized greeting
   - View quiz stats (quizzes taken, average score)
   - Select a subject (Science, Math, History, English)
   - Access profile via top-right button
   - Toggle dark/light mode
4. **Quiz**: Take quiz with AI-generated questions
5. **Results**: Automatic saving to Firebase
6. **Dashboard**: View all quiz history with color-coded scores
7. **Profile**: Customize name, bio, avatar color, preferred subjects

## 🎨 Key Features

### Navigation Bar (Subject Selection Page)
- **Back Button**: Returns to sign-up page
- **Page Title**: Centered "Choose Subject"
- **Profile Button**: Opens profile modal

### Profile Modal
- Display name editing
- Bio editing
- Avatar color picker (8 colors)
- Preferred subjects selection
- Dark/Light mode toggle
- Notifications toggle
- Logout button

### Subject Cards
- Hover effects (scale animation)
- Color-coded borders
- Subject-specific colors
- Smooth transitions
- Clean spacing

### Dark/Light Mode
- Works across all screens
- Persistent (saved to device)
- Smooth color transitions
- Accessible toggle in profile

### Firebase Integration
- User authentication
- Profile data storage
- Quiz results tracking
- Real-time updates

## 🎨 Color Themes

### Light Mode (Default)
- Navy blue gradients (#1e3a8a → #3b82f6)
- White backgrounds
- Clean, professional look

### Dark Mode
- Dark backgrounds (#1F2937)
- Purple accents (#9D4EDD)
- Easy on the eyes

## 📱 Responsive Features

✅ Works on all screen sizes
✅ Proper scrolling
✅ Touch-optimized buttons
✅ Adaptive layouts
✅ Safe area handling

## 🔥 Animations

- Landing page logo rotation & glow
- Floating particles (20 animated)
- Subject card hover effects
- Page transitions
- Theme toggle animations
- Progress bars
- Confetti celebrations

## 🐛 Troubleshooting

### If you see "useTheme must be used within ThemeProvider":
- The ThemeProvider is now in app/_layout.tsx
- Restart your app

### If Firebase isn't working:
1. Check your .env file
2. Verify Firebase project settings
3. Ensure Firestore rules are configured
4. Check Firebase Console for errors

### If dark mode doesn't persist:
- AsyncStorage is properly configured
- Theme will save automatically

## 📊 Data Structure

### userProfiles Collection:
```javascript
{
  displayName: string,
  bio: string,
  avatarColor: string,
  preferredSubjects: string[],
  notificationsEnabled: boolean,
  createdAt: timestamp
}
```

### quizResults Collection:
```javascript
{
  userId: string,
  subject: string,
  score: number,
  totalQuestions: number,
  date: timestamp
}
```

## 🎓 Next Steps

1. **Test the app**: Run and explore all features
2. **Customize colors**: Edit constants/theme.ts if desired
3. **Add more subjects**: Update the subjects array in index.tsx
4. **Add more quiz questions**: Enhance geminiService.ts
5. **Deploy**: Use `expo build` or EAS Build for production

## 💡 Tips

- The back button on subject selection returns to onboarding (sign-up)
- Profile button is accessible from subject selection page
- Quiz scores automatically update in dashboard
- All theme changes are instant
- Profile edits require clicking "Save"

## 🌟 What Makes This Special

- **Professional UI**: Clean, modern design
- **Smooth Animations**: Delightful user experience
- **Full Theme Support**: Light & dark modes
- **Complete Backend**: Firebase integration
- **Real-time Data**: Live score updates
- **Responsive**: Works everywhere
- **User-Friendly**: Intuitive navigation

Enjoy your beautiful, fully-featured quiz app! 🎉
