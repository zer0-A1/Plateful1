# 📱 Plateful Mobile App - Implementation Guide

## 🚀 Getting Started

### Initialize React Native Project

```bash
npx react-native init PlatefulApp --template react-native-template-typescript
cd PlatefulApp
```

### Install Dependencies

```bash
# Core Navigation
npm install @react-navigation/native @react-navigation/stack @react-navigation/bottom-tabs
npm install react-native-screens react-native-safe-area-context
npm install react-native-gesture-handler react-native-reanimated

# State Management
npm install @reduxjs/toolkit react-redux

# API & Storage
npm install axios @react-native-async-storage/async-storage

# UI Components
npm install react-native-vector-icons
npm install react-native-svg
npm install react-native-video  # For video player

# Forms & Validation
npm install formik yup

# Date handling
npm install date-fns

# Charts for reports
npm install react-native-chart-kit
npm install react-native-svg  # peer dependency
```

---

## 📁 Project Structure

```
/src
  /assets
    /icons
    /images
  /components
    /common
      Button.tsx
      Input.tsx
      Card.tsx
      Loading.tsx
    /meal
      FoodGroupSelector.tsx
      FoodItemPicker.tsx
      PortionSlider.tsx
      MealSummary.tsx
    /video
      VideoPlayer.tsx
      VideoPlaylist.tsx
      VideoThumbnail.tsx
    /quiz
      QuizQuestion.tsx
      QuizResult.tsx
      RewardAnimation.tsx
    /reports
      MacroChart.tsx
      ProgressTimeline.tsx
      StickerChart.tsx
  /screens
    /auth
      LoginScreen.tsx
      SignupScreen.tsx
      OnboardingScreen.tsx
    /parent
      ParentDashboardScreen.tsx
      MealLoggerScreen.tsx
      ReportsScreen.tsx
      ChildManagementScreen.tsx
    /child
      ChildDashboardScreen.tsx
      VideoPlayerScreen.tsx
      QuizGameScreen.tsx
      ProgressChartScreen.tsx
      ContentLibraryScreen.tsx
  /navigation
    AppNavigator.tsx
    AuthNavigator.tsx
    ParentNavigator.tsx
    ChildNavigator.tsx
  /services
    api.ts
    auth.ts
    storage.ts
  /store
    index.ts
    slices/
      authSlice.ts
      childSlice.ts
      mealSlice.ts
      videoSlice.ts
      quizSlice.ts
  /utils
    validators.ts
    formatters.ts
    constants.ts
  /types
    index.ts
```

---

## 🔧 Configuration Files

### src/services/api.ts

```typescript
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const API_URL = 'http://localhost:3000/api';

const api = axios.create({
  baseURL: API_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Request interceptor to add auth token
api.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response.data,
  async (error) => {
    if (error.response?.status === 401) {
      // Clear token and redirect to login
      await AsyncStorage.removeItem('authToken');
      // Navigate to login screen
    }
    return Promise.reject(error);
  }
);

export default api;
```

### src/store/index.ts

```typescript
import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import childReducer from './slices/childSlice';
import mealReducer from './slices/mealSlice';
import videoReducer from './slices/videoSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    child: childReducer,
    meal: mealReducer,
    video: videoReducer
  }
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
```

---

## 🎨 Key Components

### FoodGroupSelector.tsx

```typescript
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';

const FOOD_GROUPS = [
  { id: 'protein', name: 'Protein', icon: 'restaurant', color: '#FF6B6B' },
  { id: 'vegetables', name: 'Vegetables', icon: 'grass', color: '#51CF66' },
  { id: 'carbs', name: 'Carbs', icon: 'grain', color: '#FFD93D' },
  { id: 'fruit', name: 'Fruit', icon: 'apple', color: '#FF8787' },
  { id: 'dairy', name: 'Dairy', icon: 'local-drink', color: '#74C0FC' },
  { id: 'fats', name: 'Fats', icon: 'opacity', color: '#FFA94D' }
];

interface Props {
  onSelectGroup: (groupId: string) => void;
  selectedGroups: string[];
}

export const FoodGroupSelector: React.FC<Props> = ({ 
  onSelectGroup, 
  selectedGroups 
}) => {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Select Food Groups</Text>
      <View style={styles.grid}>
        {FOOD_GROUPS.map((group) => (
          <TouchableOpacity
            key={group.id}
            style={[
              styles.groupCard,
              { backgroundColor: group.color },
              selectedGroups.includes(group.id) && styles.selectedCard
            ]}
            onPress={() => onSelectGroup(group.id)}
          >
            <Icon name={group.icon} size={40} color="#fff" />
            <Text style={styles.groupName}>{group.name}</Text>
            {selectedGroups.includes(group.id) && (
              <View style={styles.checkmark}>
                <Icon name="check" size={20} color="#fff" />
              </View>
            )}
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 16
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between'
  },
  groupCard: {
    width: '48%',
    aspectRatio: 1,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84
  },
  selectedCard: {
    borderWidth: 3,
    borderColor: '#2E7D32'
  },
  groupName: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 8
  },
  checkmark: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: '#2E7D32',
    borderRadius: 12,
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center'
  }
});
```

---

## 🔄 Core Workflow Implementation

### MealLoggerScreen.tsx (Critical - Automatic Flow)

```typescript
import React, { useState } from 'react';
import { View, ScrollView, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import api from '../services/api';
import { FoodGroupSelector } from '../components/meal/FoodGroupSelector';
import { FoodItemPicker } from '../components/meal/FoodItemPicker';

export const MealLoggerScreen = () => {
  const navigation = useNavigation();
  const [selectedGroups, setSelectedGroups] = useState<string[]>([]);
  const [selectedFoods, setSelectedFoods] = useState([]);

  const handleSubmitMeal = async () => {
    try {
      // Submit meal to backend
      const response = await api.post('/meals', {
        childId: currentChild.id,
        mealType: 'lunch',
        foodsServed: selectedFoods
      });

      // AUTOMATIC NAVIGATION - Videos triggered!
      if (response.data.meal.triggeredVideos.length > 0) {
        // Navigate directly to video playlist
        navigation.navigate('VideoPlaylist', {
          videos: response.data.meal.triggeredVideos,
          mealId: response.data.meal._id,
          childId: currentChild.id,
          autoPlay: true  // Auto-start first video
        });
      } else {
        // No videos triggered, return to dashboard
        navigation.navigate('Dashboard');
      }
    } catch (error) {
      console.error('Error logging meal:', error);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <FoodGroupSelector 
        onSelectGroup={(group) => {/* handle */}}
        selectedGroups={selectedGroups}
      />
      {/* ... rest of meal logging UI ... */}
    </ScrollView>
  );
};
```

### VideoPlayerScreen.tsx (Auto-launch Quiz)

```typescript
import React, { useState, useEffect } from 'react';
import { View } from 'react-native';
import Video from 'react-native-video';
import { useNavigation } from '@react-navigation/native';
import api from '../services/api';

export const VideoPlayerScreen = ({ route }) => {
  const navigation = useNavigation();
  const { videoId, mealId, childId, playlist } = route.params;
  const [currentIndex, setCurrentIndex] = useState(0);

  const handleVideoEnd = async () => {
    // Record watch completion
    await api.post('/videos/watched', {
      childId,
      videoId: playlist[currentIndex].id,
      mealId,
      completionPercentage: 100
    });

    // Check if there are more videos
    if (currentIndex < playlist.length - 1) {
      // Play next video automatically
      setCurrentIndex(currentIndex + 1);
    } else {
      // All videos watched - AUTOMATIC QUIZ LAUNCH
      const quiz = await api.get(`/quizzes/video/${videoId}`);
      
      navigation.navigate('QuizGame', {
        quiz: quiz.data,
        videoId,
        childId,
        mealId
      });
    }
  };

  return (
    <View style={{ flex: 1 }}>
      <Video
        source={{ uri: playlist[currentIndex].videoUrl }}
        onEnd={handleVideoEnd}
        style={{ flex: 1 }}
        resizeMode="contain"
        controls={true}
      />
    </View>
  );
};
```

---

## 🎮 Navigation Setup

### AppNavigator.tsx

```typescript
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { useSelector } from 'react-redux';

import AuthNavigator from './AuthNavigator';
import ParentNavigator from './ParentNavigator';
import ChildNavigator from './ChildNavigator';

const Stack = createStackNavigator();

export const AppNavigator = () => {
  const { isAuthenticated, userType } = useSelector((state) => state.auth);

  return (
    <NavigationContainer>
      {!isAuthenticated ? (
        <AuthNavigator />
      ) : userType === 'parent' ? (
        <ParentNavigator />
      ) : (
        <ChildNavigator />
      )}
    </NavigationContainer>
  );
};
```

---

## 🧪 Testing Checklist

### Automatic Workflow Testing
- [ ] Meal submission triggers videos correctly
- [ ] Videos auto-play in sequence
- [ ] Quiz launches automatically after videos
- [ ] Rewards display after quiz completion
- [ ] Navigation returns to dashboard
- [ ] No manual navigation required between steps

### Feature Testing
- [ ] User registration and login
- [ ] Child profile creation
- [ ] Meal logging with food selection
- [ ] Video playback
- [ ] Quiz interaction
- [ ] Reports display
- [ ] Offline capability

---

## 📱 Platform-Specific Notes

### iOS
```bash
cd ios && pod install
```

### Android
Update `android/app/build.gradle`:
```gradle
minSdkVersion = 21
targetSdkVersion = 33
```

---

## 🚀 Running the App

```bash
# Start Metro bundler
npm start

# Run on iOS
npm run ios

# Run on Android
npm run android
```

---

## 🎨 Design System

### Colors
```typescript
export const Colors = {
  primary: '#4CAF50',
  secondary: '#FF9800',
  protein: '#FF6B6B',
  vegetables: '#51CF66',
  carbs: '#FFD93D',
  fruit: '#FF8787',
  dairy: '#74C0FC',
  fats: '#FFA94D',
  success: '#4CAF50',
  error: '#F44336',
  warning: '#FF9800',
  background: '#F5F5F5',
  text: '#212121'
};
```

### Typography
```typescript
export const Typography = {
  h1: { fontSize: 32, fontWeight: 'bold' },
  h2: { fontSize: 24, fontWeight: 'bold' },
  h3: { fontSize: 20, fontWeight: '600' },
  body: { fontSize: 16, fontWeight: 'normal' },
  caption: { fontSize: 14, fontWeight: 'normal' }
};
```

---

## 📦 Build for Production

### iOS
```bash
cd ios
xcodebuild -workspace PlatefulApp.xcworkspace -scheme PlatefulApp -configuration Release
```

### Android
```bash
cd android
./gradlew assembleRelease
```

---

This guide provides the foundation for implementing the Plateful mobile app. Follow the automatic workflow patterns closely - they're the key differentiator of this app!
