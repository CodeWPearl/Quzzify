# Welcome to your Expo app 👋

This is an [Expo](https://expo.dev) project created with [`create-expo-app`](https://www.npmjs.com/package/create-expo-app).

## Get started

1. Install dependencies

   ```bash
   npm install
   ```

2. Start the app

   ```bash
   npx expo start
   ```

In the output, you'll find options to open the app in a

- [development build](https://docs.expo.dev/develop/development-builds/introduction/)
- [Android emulator](https://docs.expo.dev/workflow/android-studio-emulator/)
- [iOS simulator](https://docs.expo.dev/workflow/ios-simulator/)
- [Expo Go](https://expo.dev/go), a limited sandbox for trying out app development with Expo

You can start developing by editing the files inside the **app** directory. This project uses [file-based routing](https://docs.expo.dev/router/introduction).

# Quzzify - Quiz App with AI-Generated Questions

A beautiful, modern quiz application built with React Native and Expo, featuring Firebase authentication, AI-generated questions using Google's Gemini API, and comprehensive progress tracking.

## Features

🎨 **Beautiful Design**
- Modern white and purple theme
- Smooth animations and transitions
- Rounded cards with soft shadows
- Clean, minimal interface

🔐 **Authentication**
- Firebase Authentication with email/password
- Secure user registration and login
- Persistent user sessions

🧠 **AI-Powered Quizzes**
- Dynamic question generation using Gemini 2.5 Flash API
- Multiple subjects: Science, Math, History, English
- Multiple choice questions with explanations
- Adaptive difficulty levels

📊 **Progress Tracking**
- Dashboard with quiz history
- Score tracking and analytics
- Subject-wise performance metrics
- Firebase Firestore for data persistence

🚀 **Modern Architecture**
- React Native with Expo
- TypeScript for type safety
- Firebase for backend services
- Context API for state management

## Setup Instructions

### Prerequisites
- Node.js (v16 or higher)
- Expo CLI (`npm install -g @expo/cli`)
- Firebase account
- Google AI Studio account (for Gemini API)

### 1. Install Dependencies

```bash
cd Quzzify
npm install
```

### 2. Firebase Setup

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project
3. Enable Authentication (Email/Password)
4. Create a Firestore database
5. Copy your Firebase config from Project Settings
6. Update `config/firebase.ts` with your Firebase credentials:

```typescript
const firebaseConfig = {
  apiKey: "your-api-key",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "123456789",
  appId: "your-app-id"
};
```

### 3. Gemini API Setup (Optional)

1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Create an API key
3. Update `services/geminiService.ts` with your API key:

```typescript
const GEMINI_API_KEY = 'your-gemini-api-key';
```

4. Replace the sample questions in `app/quiz/[subject].tsx` with Gemini API calls:

```typescript
// Replace generateSampleQuestions() with:
const questions = await generateQuizWithGemini(subject || 'general');
```

### 4. Firestore Rules

Set up Firestore security rules:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users can only access their own data
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Quiz results can only be created/read by the user who owns them
    match /quizResults/{resultId} {
      allow read, write: if request.auth != null && resource.data.userId == request.auth.uid;
      allow create: if request.auth != null && request.auth.uid == request.resource.data.userId;
    }
  }
}
```

### 5. Start the App

```bash
npx expo start
```

Choose your preferred platform:
- Press `a` for Android emulator
- Press `i` for iOS simulator
- Scan QR code with Expo Go app

## Project Structure

```
Quzzify/
├── app/                    # App screens (file-based routing)
│   ├── (tabs)/            # Tab navigation
│   │   ├── index.tsx      # Home screen
│   │   └── dashboard.tsx  # Dashboard screen
│   ├── quiz/              # Quiz screens
│   │   └── [subject].tsx  # Dynamic quiz screen
│   ├── onboarding.tsx     # Auth screen
│   └── _layout.tsx        # Root layout
├── components/            # Reusable components
├── config/               # Configuration files
│   └── firebase.ts       # Firebase config
├── contexts/             # React contexts
│   └── AuthContext.tsx   # Authentication context
├── constants/            # App constants
│   └── theme.ts          # Theme configuration
└── services/             # API services
    └── geminiService.ts  # Gemini API integration
```

## Customization

### Adding New Subjects

1. Update the subjects array in `app/(tabs)/index.tsx`:

```typescript
const subjects = [
  { id: 'science', name: 'Science', icon: '🧪', color: '#10B981' },
  { id: 'geography', name: 'Geography', icon: '🌍', color: '#8B5CF6' },
  // Add more subjects...
];
```

2. Add sample questions in `app/quiz/[subject].tsx` or configure Gemini API for the new subject.

### Customizing Theme

Update colors in `constants/theme.ts`:

```typescript
export const Colors = {
  light: {
    primary: '#6A0DAD',    // Royal Purple
    secondary: '#9D4EDD',  // Accent Purple
    // Add your custom colors...
  },
};
```

### Adding Question Types

Extend the `Question` interface to support different question types:

```typescript
interface Question {
  question: string;
  type: 'multiple-choice' | 'true-false' | 'fill-blank';
  options?: string[];
  correctAnswer: number | string;
  explanation?: string;
}
```

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE.md](LICENSE.md) file for details.

## Acknowledgments

- [Expo](https://expo.dev/) for the amazing development platform
- [Firebase](https://firebase.google.com/) for backend services
- [Google AI](https://ai.google.dev/) for the Gemini API
- [React Navigation](https://reactnavigation.org/) for navigation

## Support

If you encounter any issues or have questions, please:

1. Check the [Issues](https://github.com/your-username/quzzify/issues) page
2. Create a new issue with detailed information
3. Contact the maintainers

---

Built with ❤️ using React Native and Expo

## Learn more

To learn more about developing your project with Expo, look at the following resources:

- [Expo documentation](https://docs.expo.dev/): Learn fundamentals, or go into advanced topics with our [guides](https://docs.expo.dev/guides).
- [Learn Expo tutorial](https://docs.expo.dev/tutorial/introduction/): Follow a step-by-step tutorial where you'll create a project that runs on Android, iOS, and the web.

## Join the community

Join our community of developers creating universal apps.

- [Expo on GitHub](https://github.com/expo/expo): View our open source platform and contribute.
- [Discord community](https://chat.expo.dev): Chat with Expo users and ask questions.
