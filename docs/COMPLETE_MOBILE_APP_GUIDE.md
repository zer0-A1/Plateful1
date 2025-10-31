# 📱 COMPLETE THE MOBILE APP - STEP-BY-STEP GUIDE

**Time Required**: 10-15 hours  
**Difficulty**: Intermediate  
**Prerequisites**: React Native basics, Redux knowledge

---

## 🎯 WHAT YOU'LL BUILD

You'll complete 11 screens following the LoginScreen.js template:
1. SignupScreen (Auth)
2. OnboardingScreen (Auth)
3. ParentDashboardScreen (Parent)
4. MealLoggerScreen (Parent)
5. ReportsScreen (Parent)
6. SettingsScreen (Parent)
7. ChildDashboardScreen (Child)
8. VideoPlayerScreen (Child)
9. ContentLibraryScreen (Child)
10. ProgressChartScreen (Child)
11. QuizGameScreen (Child - Modal)

---

## 📋 PREPARATION

### 1. Review the LoginScreen.js

Location: `mobile/src/screens/Auth/LoginScreen.js`

**Key patterns to follow**:
```javascript
// 1. Imports
import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';

// 2. Component structure
const ScreenName = ({ navigation }) => {
  const dispatch = useDispatch();
  const { loading, error } = useSelector((state) => state.auth);
  
  // State management
  const [data, setData] = useState('');
  
  // Handler functions
  const handleAction = async () => {
    const result = await dispatch(someAction(data));
    // Handle result
  };
  
  return (
    <View style={styles.container}>
      {/* Your UI */}
    </View>
  );
};

// 3. Styles
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
});

export default ScreenName;
```

### 2. Understand the API Service

Location: `mobile/src/services/api.js`

All endpoints are already mapped. Just use them:
```javascript
import { childAPI, mealAPI, videoAPI, quizAPI } from '../services/api';

// Examples:
const children = await childAPI.getAll();
const meal = await mealAPI.log(mealData);
const videos = await videoAPI.getTriggered(mealId);
```

---

## 🚀 STEP-BY-STEP IMPLEMENTATION

### STEP 1: Signup Screen (2 hours)

**File**: `mobile/src/screens/Auth/SignupScreen.js`

**What it needs**:
- Form fields: firstName, lastName, email, password, confirmPassword, phone
- Validation: email format, password match, all fields required
- Submit: Call `dispatch(register(userData))`
- Navigation: On success → Onboarding, or link to Login

**Code template**:
```javascript
import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { register } from '../../store/slices/authSlice';

const SignupScreen = ({ navigation }) => {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [phone, setPhone] = useState('');

  const handleSignup = async () => {
    // Validation
    if (password !== confirmPassword) {
      Alert.alert('Error', 'Passwords do not match');
      return;
    }

    const result = await dispatch(register({
      email,
      password,
      firstName,
      lastName,
      phone
    }));

    if (register.fulfilled.match(result)) {
      navigation.navigate('Onboarding');
    }
  };

  return (
    // Similar to LoginScreen but with more fields
  );
};
```

**Styling tips**:
- Use same colors as LoginScreen
- Keep consistent spacing
- Use ScrollView for long forms

---

### STEP 2: Onboarding Screen (3 hours)

**File**: `mobile/src/screens/Auth/OnboardingScreen.js`

**What it needs**:
- Multi-step wizard (3-4 steps)
- Step 1: Welcome message
- Step 2: Create first child profile
- Step 3: Baseline food experience (loves/neutral/hesitant)
- Step 4: Dietary restrictions
- Navigation: On completion → Parent Navigator

**Code structure**:
```javascript
const OnboardingScreen = ({ navigation }) => {
  const [step, setStep] = useState(1);
  const [childData, setChildData] = useState({
    name: '',
    age: '',
    gender: '',
    baselineExperience: {},
    dietaryRestrictions: {}
  });

  const handleNext = () => {
    if (step < 4) {
      setStep(step + 1);
    } else {
      // Save child and complete onboarding
      handleComplete();
    }
  };

  const handleComplete = async () => {
    await childAPI.create(childData);
    // Navigate to parent app
  };

  return (
    <View style={styles.container}>
      {step === 1 && <WelcomeStep onNext={handleNext} />}
      {step === 2 && <ChildInfoStep data={childData} setData={setChildData} onNext={handleNext} />}
      {step === 3 && <BaselineStep data={childData} setData={setChildData} onNext={handleNext} />}
      {step === 4 && <RestrictionsStep data={childData} setData={setChildData} onNext={handleComplete} />}
      
      <ProgressIndicator currentStep={step} totalSteps={4} />
    </View>
  );
};
```

**Components to build**:
- WelcomeStep: Simple welcome message
- ChildInfoStep: Name, age, gender inputs
- BaselineStep: Food group selections (loves/neutral/hesitant)
- RestrictionsStep: Allergies and restrictions
- ProgressIndicator: Dots showing current step

---

### STEP 3: Parent Dashboard (2 hours)

**File**: `mobile/src/screens/Parent/ParentDashboardScreen.js`

**What it needs**:
- List of children (FlatList)
- Each child card shows: name, age, stickers count, last activity
- "Add Child" button
- Tap child → Navigate to child details
- Pull to refresh

**Code structure**:
```javascript
const ParentDashboardScreen = ({ navigation }) => {
  const [children, setChildren] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadChildren();
  }, []);

  const loadChildren = async () => {
    try {
      const response = await childAPI.getAll();
      setChildren(response.data.children);
    } catch (error) {
      Alert.alert('Error', 'Could not load children');
    }
  };

  const renderChild = ({ item }) => (
    <TouchableOpacity 
      style={styles.childCard}
      onPress={() => navigation.navigate('ChildDetails', { childId: item._id })}
    >
      <Text style={styles.childName}>{item.name}</Text>
      <Text style={styles.childAge}>{item.age} years old</Text>
      <View style={styles.statsRow}>
        <Icon name="star" size={16} color="#FFD93D" />
        <Text>{item.rewards.totalStickers} stickers</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={children}
        renderItem={renderChild}
        keyExtractor={(item) => item._id}
        refreshing={refreshing}
        onRefresh={loadChildren}
      />
      
      <TouchableOpacity 
        style={styles.addButton}
        onPress={() => navigation.navigate('AddChild')}
      >
        <Icon name="plus" size={24} color="#FFFFFF" />
      </TouchableOpacity>
    </View>
  );
};
```

**Design tips**:
- Cards with shadows
- Use food-themed colors
- Big, tappable areas
- Clear visual hierarchy

---

### STEP 4: Meal Logger Screen (3 hours) - MOST IMPORTANT!

**File**: `mobile/src/screens/Parent/MealLoggerScreen.js`

**What it needs**:
- Select child (if multiple)
- Select meal type (breakfast/lunch/dinner/snack)
- Food group selection (6 groups with icons)
- For each group → Food item picker
- Submit button
- **On submit → Automatically navigate to video screen**

**Code structure**:
```javascript
const MealLoggerScreen = ({ navigation }) => {
  const [selectedChild, setSelectedChild] = useState(null);
  const [mealType, setMealType] = useState('');
  const [selectedFoods, setSelectedFoods] = useState([]);

  const foodGroups = [
    { id: 'protein', name: 'Protein', color: '#FF6B6B', icon: 'food-drumstick' },
    { id: 'vegetables', name: 'Veggies', color: '#51CF66', icon: 'food-carrot' },
    { id: 'carbs', name: 'Carbs', color: '#FFD93D', icon: 'bread-slice' },
    { id: 'fruit', name: 'Fruit', color: '#FF8787', icon: 'food-apple' },
    { id: 'dairy', name: 'Dairy', color: '#74C0FC', icon: 'cup' },
    { id: 'fats', name: 'Fats', color: '#FFB946', icon: 'oil' },
  ];

  const handleSelectFoodGroup = (group) => {
    navigation.navigate('FoodPicker', {
      foodGroup: group,
      onSelect: (foods) => {
        setSelectedFoods([...selectedFoods, ...foods]);
      }
    });
  };

  const handleSubmit = async () => {
    const mealData = {
      childId: selectedChild._id,
      mealType,
      foodsServed: selectedFoods.map(f => ({
        foodId: f._id,
        foodGroup: f.foodGroup,
        portionSize: f.portion || 100
      }))
    };

    try {
      const response = await mealAPI.log(mealData);
      
      // AUTOMATIC NAVIGATION TO VIDEOS!
      if (response.data.meal.triggeredVideos.length > 0) {
        navigation.navigate('Child', {
          screen: 'Videos',
          params: {
            mealId: response.data.meal.id,
            videos: response.data.meal.triggeredVideos
          }
        });
      }
    } catch (error) {
      Alert.alert('Error', 'Could not log meal');
    }
  };

  return (
    <ScrollView style={styles.container}>
      {/* Child selector */}
      <ChildSelector value={selectedChild} onChange={setSelectedChild} />
      
      {/* Meal type selector */}
      <MealTypeSelector value={mealType} onChange={setMealType} />
      
      {/* Food groups grid */}
      <View style={styles.foodGroupsGrid}>
        {foodGroups.map(group => (
          <TouchableOpacity
            key={group.id}
            style={[styles.foodGroupCard, { backgroundColor: group.color }]}
            onPress={() => handleSelectFoodGroup(group)}
          >
            <Icon name={group.icon} size={40} color="#FFFFFF" />
            <Text style={styles.foodGroupName}>{group.name}</Text>
          </TouchableOpacity>
        ))}
      </View>
      
      {/* Selected foods list */}
      <SelectedFoodsList foods={selectedFoods} onRemove={removeFood} />
      
      {/* Submit button */}
      <TouchableOpacity 
        style={styles.submitButton}
        onPress={handleSubmit}
        disabled={selectedFoods.length === 0}
      >
        <Text style={styles.submitButtonText}>Log Meal & Watch Videos</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};
```

**This is the MOST IMPORTANT screen!** The automatic video triggering starts here.

---

### STEP 5: Child Dashboard (2 hours)

**File**: `mobile/src/screens/Child/ChildDashboardScreen.js`

**What it needs**:
- Welcome message with child's name
- "New Videos!" badge if videos available
- Sticker count display
- Recent badges
- Quick actions: Watch Videos, Browse Library, View Progress

**Code structure**:
```javascript
const ChildDashboardScreen = ({ navigation, route }) => {
  const childId = route.params?.childId;
  const [child, setChild] = useState(null);
  const [hasNewVideos, setHasNewVideos] = useState(false);

  useEffect(() => {
    loadChildData();
  }, []);

  const loadChildData = async () => {
    const response = await childAPI.getById(childId);
    setChild(response.data.child);
    
    // Check for new videos
    // Implementation...
  };

  return (
    <ScrollView style={styles.container}>
      {/* Welcome header */}
      <View style={styles.header}>
        <Text style={styles.welcomeText}>Hi, {child?.name}! 👋</Text>
        <Text style={styles.subtitle}>Ready to learn?</Text>
      </View>

      {/* New videos notification */}
      {hasNewVideos && (
        <TouchableOpacity 
          style={styles.newVideosCard}
          onPress={() => navigation.navigate('Videos')}
        >
          <Icon name="play-circle" size={60} color="#FF6B6B" />
          <Text style={styles.newVideosText}>New Videos!</Text>
          <Text style={styles.newVideosSubtext}>Tap to watch and earn stickers</Text>
        </TouchableOpacity>
      )}

      {/* Sticker count */}
      <View style={styles.stickersCard}>
        <Icon name="star" size={40} color="#FFD93D" />
        <Text style={styles.stickerCount}>{child?.rewards.totalStickers}</Text>
        <Text style={styles.stickerLabel}>Stickers Earned!</Text>
      </View>

      {/* Recent badges */}
      <View style={styles.badgesSection}>
        <Text style={styles.sectionTitle}>My Badges</Text>
        <FlatList
          horizontal
          data={child?.rewards.badges.slice(0, 5)}
          renderItem={({ item }) => (
            <View style={styles.badgeItem}>
              <Icon name="medal" size={40} color="#6C63FF" />
              <Text style={styles.badgeName}>{item.name}</Text>
            </View>
          )}
        />
      </View>
    </ScrollView>
  );
};
```

---

### STEP 6: Video Player Screen (2 hours)

**File**: `mobile/src/screens/Child/VideoPlayerScreen.js`

**What it needs**:
- Video player component (react-native-video)
- Playlist of videos
- Auto-play next video
- Progress tracking
- **When playlist ends → Auto-launch quiz**

**Code structure**:
```javascript
import Video from 'react-native-video';

const VideoPlayerScreen = ({ route }) => {
  const { mealId, videos } = route.params;
  const [currentIndex, setCurrentIndex] = useState(0);
  const [progress, setProgress] = useState(0);

  const currentVideo = videos[currentIndex];

  const handleVideoEnd = async () => {
    // Record watch history
    await videoAPI.recordWatch({
      childId: route.params.childId,
      videoId: currentVideo._id,
      mealId,
      completionPercentage: 100
    });

    // Check if more videos
    if (currentIndex < videos.length - 1) {
      // Play next video
      setCurrentIndex(currentIndex + 1);
    } else {
      // All videos watched - LAUNCH QUIZ!
      const quiz = await quizAPI.getByVideo(currentVideo._id);
      navigation.navigate('QuizGame', {
        quiz: quiz.data.quiz,
        videoId: currentVideo._id,
        childId: route.params.childId,
        mealId
      });
    }
  };

  return (
    <View style={styles.container}>
      <Video
        source={{ uri: currentVideo.videoUrl }}
        style={styles.video}
        controls
        resizeMode="contain"
        onEnd={handleVideoEnd}
        onProgress={(data) => setProgress(data.currentTime / data.seekableDuration)}
      />

      <View style={styles.infoContainer}>
        <Text style={styles.title}>{currentVideo.title}</Text>
        <Text style={styles.description}>{currentVideo.description}</Text>
        
        <View style={styles.playlistProgress}>
          <Text>Video {currentIndex + 1} of {videos.length}</Text>
          <ProgressBar progress={progress} />
        </View>
      </View>
    </View>
  );
};
```

---

### STEP 7: Quiz Game Screen (2 hours)

**File**: `mobile/src/screens/Child/QuizGameScreen.js`

**What it needs**:
- Display questions one at a time
- Multiple choice buttons
- Submit button
- Show correct/incorrect feedback
- Calculate score
- **On complete → Show rewards screen**

**Code structure**:
```javascript
const QuizGameScreen = ({ route, navigation }) => {
  const { quiz, videoId, childId, mealId } = route.params;
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [showFeedback, setShowFeedback] = useState(false);

  const question = quiz.questions[currentQuestion];

  const handleAnswer = (optionId) => {
    const answer = {
      questionId: question.questionId,
      selectedAnswer: optionId
    };

    setAnswers([...answers, answer]);
    setShowFeedback(true);

    // After 1.5 seconds, move to next question
    setTimeout(() => {
      if (currentQuestion < quiz.questions.length - 1) {
        setCurrentQuestion(currentQuestion + 1);
        setShowFeedback(false);
      } else {
        // Quiz complete - submit and show results
        handleQuizComplete();
      }
    }, 1500);
  };

  const handleQuizComplete = async () => {
    const result = await quizAPI.submit({
      childId,
      quizId: quiz._id,
      videoId,
      mealId,
      answers
    });

    // Navigate to results screen with animation
    navigation.navigate('QuizResult', {
      result: result.data.result,
      childRewards: result.data.childRewards
    });
  };

  return (
    <View style={styles.container}>
      <Text style={styles.questionNumber}>
        Question {currentQuestion + 1} of {quiz.questions.length}
      </Text>

      <Text style={styles.questionText}>{question.questionText}</Text>

      {question.options.map((option) => (
        <TouchableOpacity
          key={option.optionId}
          style={styles.optionButton}
          onPress={() => handleAnswer(option.optionId)}
          disabled={showFeedback}
        >
          <Text style={styles.optionText}>{option.text}</Text>
        </TouchableOpacity>
      ))}

      {showFeedback && (
        <FeedbackAnimation isCorrect={/* check if correct */} />
      )}
    </View>
  );
};
```

---

## 🎨 STYLING GUIDELINES

### Colors to Use
```javascript
const colors = {
  primary: '#6C63FF',
  secondary: '#FF6B6B',
  success: '#51CF66',
  warning: '#FFD93D',
  background: '#F8F9FA',
  surface: '#FFFFFF',
  text: '#2D3436',
  textLight: '#636E72',
  border: '#DFE6E9',
};
```

### Common Styles
```javascript
const commonStyles = {
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 20,
    marginVertical: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  button: {
    backgroundColor: colors.primary,
    borderRadius: 12,
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
};
```

---

## 🧪 TESTING CHECKLIST

After building each screen:

- [ ] Screen renders without errors
- [ ] Navigation works (back button, tab navigation)
- [ ] Form validation works (if applicable)
- [ ] API calls succeed
- [ ] Loading states show spinner
- [ ] Error messages display correctly
- [ ] Styling looks good on iOS and Android
- [ ] Keyboard doesn't cover inputs (use KeyboardAvoidingView)
- [ ] Images and icons load correctly

---

## 🚀 FINAL INTEGRATION

### Connect Everything

1. **Test the full flow**:
   ```
   Parent logs meal → 
   Videos auto-triggered → 
   Child watches videos → 
   Quiz auto-launches → 
   Rewards shown → 
   Dashboard updated
   ```

2. **Verify automatic transitions**:
   - After meal submit → Navigate to videos
   - After videos → Navigate to quiz
   - After quiz → Show rewards modal
   - After rewards → Return to dashboard

3. **Test edge cases**:
   - No internet connection
   - API errors
   - Empty states (no children, no meals)
   - First-time user experience

---

## 💡 PRO TIPS

1. **Start simple**: Get basic version working first, add polish later
2. **Copy patterns**: LoginScreen is your template for everything
3. **Test frequently**: Run app after each screen
4. **Use mock data**: Test UI before API is working
5. **Commit often**: Git commit after each working screen
6. **Ask for help**: React Native community is very helpful

---

## 📚 HELPFUL RESOURCES

### React Native
- Components: https://reactnative.dev/docs/components-and-apis
- Debugging: https://reactnative.dev/docs/debugging

### Redux
- Redux Toolkit: https://redux-toolkit.js.org/tutorials/quick-start
- Async Thunks: https://redux-toolkit.js.org/api/createAsyncThunk

### Libraries
- Navigation: https://reactnavigation.org/docs/getting-started
- Icons: https://github.com/oblador/react-native-vector-icons
- Video: https://github.com/react-native-video/react-native-video

---

## ✅ COMPLETION CHECKLIST

### Week 1
- [ ] Day 1: SignupScreen complete
- [ ] Day 2: OnboardingScreen complete
- [ ] Day 3: ParentDashboardScreen complete
- [ ] Day 4: MealLoggerScreen complete
- [ ] Day 5: ReportsScreen complete

### Week 2
- [ ] Day 1: ChildDashboardScreen complete
- [ ] Day 2: VideoPlayerScreen complete
- [ ] Day 3: QuizGameScreen complete
- [ ] Day 4: ProgressChartScreen complete
- [ ] Day 5: Settings + remaining components

### Week 3
- [ ] Redux slices (childSlice, mealSlice, videoSlice, quizSlice)
- [ ] Reusable components
- [ ] Testing and bug fixes
- [ ] Polish and animations

---

## 🎉 WHEN YOU'RE DONE

You'll have:
- ✅ Complete mobile app
- ✅ Full parent functionality
- ✅ Full child experience
- ✅ Automatic meal → video → quiz flow
- ✅ Gamification system
- ✅ Reports and analytics
- ✅ Production-ready code

**READY FOR APP STORE SUBMISSION!** 🚀

---

**YOU CAN DO THIS!** The backend is complete, the patterns are clear, and you have all the tools. Just follow this guide step by step! 💪

Good luck! 🍀
