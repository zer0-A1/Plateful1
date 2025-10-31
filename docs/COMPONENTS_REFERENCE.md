# 📱 PLATEFUL MOBILE COMPONENTS - COMPLETE REFERENCE

**Created**: October 28, 2025  
**Total Components**: 15  
**Status**: Complete & Ready to Use

---

## 📦 COMPONENTS OVERVIEW

All components are **production-ready**, **fully styled**, and **include PropTypes validation**.

### Component Categories

1. **Common** (6 components) - Reusable UI elements
2. **Meal** (3 components) - Meal logging functionality
3. **Video** (1 component) - Video display
4. **Quiz** (2 components) - Quiz gameplay
5. **Child** (2 components) - Child management
6. **Reports** (1 component) - Statistics display

---

## 🎨 COMMON COMPONENTS (6)

### 1. Button
**Location**: `src/components/Common/Button.js`

**Description**: Versatile button component with multiple variants, sizes, and states.

**Props**:
```javascript
{
  title: string.isRequired,     // Button text
  onPress: func.isRequired,     // Click handler
  variant: string,              // 'primary' | 'secondary' | 'success' | 'danger' | 'outline' | 'ghost'
  size: string,                 // 'small' | 'medium' | 'large'
  disabled: bool,               // Disable button
  loading: bool,                // Show loading spinner
  icon: string,                 // Material icon name
  iconPosition: string,         // 'left' | 'right'
  fullWidth: bool,              // Full width button
  style: object,                // Custom styles
  textStyle: object             // Custom text styles
}
```

**Usage Example**:
```javascript
import { Button } from '../components/Common';

<Button
  title="Log Meal"
  onPress={handleSubmit}
  variant="primary"
  size="large"
  icon="silverware-fork-knife"
  fullWidth
/>
```

---

### 2. Input
**Location**: `src/components/Common/Input.js`

**Description**: Text input with label, icons, validation, and password toggle.

**Props**:
```javascript
{
  label: string,                // Input label
  value: string,                // Input value
  onChangeText: func.isRequired, // Change handler
  placeholder: string,          // Placeholder text
  error: string,                // Error message
  icon: string,                 // Left icon name
  secureTextEntry: bool,        // Password field
  keyboardType: string,         // Keyboard type
  autoCapitalize: string,       // Auto capitalization
  multiline: bool,              // Multiline input
  numberOfLines: number,        // Lines for multiline
  editable: bool,               // Enable/disable
  maxLength: number,            // Max character count
  style: object,                // Custom styles
  containerStyle: object        // Container styles
}
```

**Usage Example**:
```javascript
import { Input } from '../components/Common';

<Input
  label="Email"
  value={email}
  onChangeText={setEmail}
  placeholder="Enter your email"
  error={errors.email}
  icon="email-outline"
  keyboardType="email-address"
/>
```

---

### 3. Card
**Location**: `src/components/Common/Card.js`

**Description**: Container card with elevation, padding options, and tap support.

**Props**:
```javascript
{
  children: node.isRequired,    // Card content
  onPress: func,                // Optional tap handler
  style: object,                // Custom styles
  elevation: string,            // 'none' | 'small' | 'medium' | 'large'
  padding: string,              // 'none' | 'small' | 'medium' | 'large'
  backgroundColor: string       // Background color
}
```

**Usage Example**:
```javascript
import { Card } from '../components/Common';

<Card elevation="medium" padding="large" onPress={handlePress}>
  <Text>Card Content</Text>
</Card>
```

---

### 4. LoadingSpinner
**Location**: `src/components/Common/LoadingSpinner.js`

**Description**: Loading indicator with optional text and full-screen mode.

**Props**:
```javascript
{
  size: string,                 // 'small' | 'large'
  color: string,                // Spinner color
  text: string,                 // Loading text
  fullScreen: bool              // Full screen overlay
}
```

**Usage Example**:
```javascript
import { LoadingSpinner } from '../components/Common';

<LoadingSpinner 
  size="large" 
  text="Loading children..." 
  fullScreen 
/>
```

---

### 5. EmptyState
**Location**: `src/components/Common/EmptyState.js`

**Description**: Empty state placeholder with icon, message, and optional action.

**Props**:
```javascript
{
  icon: string,                 // Material icon name
  title: string.isRequired,     // Main message
  message: string,              // Subtitle
  actionText: string,           // Button text
  onAction: func                // Button handler
}
```

**Usage Example**:
```javascript
import { EmptyState } from '../components/Common';

<EmptyState
  icon="food"
  title="No meals logged yet"
  message="Start by logging your first meal"
  actionText="Log Meal"
  onAction={() => navigation.navigate('LogMeal')}
/>
```

---

### 6. ProgressBar
**Location**: `src/components/Common/ProgressBar.js`

**Description**: Progress indicator bar with percentage display.

**Props**:
```javascript
{
  progress: number,             // 0-100
  height: number,               // Bar height
  color: string,                // Fill color
  backgroundColor: string,      // Track color
  showPercentage: bool,         // Show % text
  animated: bool,               // Animate progress
  style: object                 // Custom styles
}
```

**Usage Example**:
```javascript
import { ProgressBar } from '../components/Common';

<ProgressBar
  progress={75}
  height={10}
  color="#51CF66"
  showPercentage
/>
```

---

## 🍽️ MEAL COMPONENTS (3)

### 7. FoodGroupSelector
**Location**: `src/components/Meal/FoodGroupSelector.js`

**Description**: Grid selector for the 6 food groups with visual cards.

**Props**:
```javascript
{
  selectedGroups: array,        // Array of selected group IDs
  onSelectGroup: func.isRequired // Selection handler
}
```

**Usage Example**:
```javascript
import { FoodGroupSelector, FOOD_GROUPS } from '../components/Meal';

<FoodGroupSelector
  selectedGroups={selectedGroups}
  onSelectGroup={(group) => handleGroupSelect(group)}
/>
```

**Exports**:
- `FoodGroupSelector` - Component
- `FOOD_GROUPS` - Array of food group definitions

---

### 8. FoodItemCard
**Location**: `src/components/Meal/FoodItemCard.js`

**Description**: Individual food item card with selection state and nutrition info.

**Props**:
```javascript
{
  food: object.isRequired,      // Food data
  isSelected: bool,             // Selection state
  onPress: func.isRequired,     // Tap handler
  showNutrition: bool           // Show nutrition info
}
```

**Usage Example**:
```javascript
import { FoodItemCard } from '../components/Meal';

<FoodItemCard
  food={foodItem}
  isSelected={selectedFoods.includes(foodItem._id)}
  onPress={() => toggleFood(foodItem)}
  showNutrition
/>
```

---

### 9. MealTypeSelector
**Location**: `src/components/Meal/MealTypeSelector.js`

**Description**: Horizontal selector for meal types (breakfast, lunch, dinner, snack).

**Props**:
```javascript
{
  selectedType: string,         // Selected meal type ID
  onSelect: func.isRequired     // Selection handler
}
```

**Usage Example**:
```javascript
import { MealTypeSelector, MEAL_TYPES } from '../components/Meal';

<MealTypeSelector
  selectedType={mealType}
  onSelect={(type) => setMealType(type)}
/>
```

**Exports**:
- `MealTypeSelector` - Component
- `MEAL_TYPES` - Array of meal type definitions

---

## 🎥 VIDEO COMPONENTS (1)

### 10. VideoCard
**Location**: `src/components/Video/VideoCard.js`

**Description**: Video thumbnail card with metadata, progress bar, and play button.

**Props**:
```javascript
{
  video: object.isRequired,     // Video data
  onPress: func.isRequired,     // Tap handler
  showProgress: bool,           // Show progress bar
  progress: number              // Progress percentage (0-100)
}
```

**Usage Example**:
```javascript
import { VideoCard } from '../components/Video';

<VideoCard
  video={video}
  onPress={() => playVideo(video)}
  showProgress
  progress={watchProgress}
/>
```

---

## 🎮 QUIZ COMPONENTS (2)

### 11. QuizQuestion
**Location**: `src/components/Quiz/QuizQuestion.js`

**Description**: Interactive quiz question with multiple choice options and feedback.

**Props**:
```javascript
{
  question: object.isRequired,  // Question data
  selectedAnswer: string,       // Selected option ID
  onSelectAnswer: func.isRequired, // Answer handler
  showFeedback: bool,           // Show correct/incorrect
  correctAnswer: string         // Correct option ID
}
```

**Usage Example**:
```javascript
import { QuizQuestion } from '../components/Quiz';

<QuizQuestion
  question={currentQuestion}
  selectedAnswer={selectedAnswer}
  onSelectAnswer={(optionId) => handleAnswer(optionId)}
  showFeedback={showFeedback}
  correctAnswer={currentQuestion.correctAnswerId}
/>
```

---

### 12. QuizResult
**Location**: `src/components/Quiz/QuizResult.js`

**Description**: Quiz completion screen with score, stats, rewards, and actions.

**Props**:
```javascript
{
  result: object.isRequired,    // Result data
  onContinue: func.isRequired,  // Continue handler
  onRetry: func                 // Retry handler
}
```

**Result Object Shape**:
```javascript
{
  percentage: number,           // Score percentage
  correctAnswers: number,       // Number correct
  totalQuestions: number,       // Total questions
  stickersEarned: number,       // Stickers awarded
  totalStickers: number,        // Total stickers
  badgesEarned: array          // New badges
}
```

**Usage Example**:
```javascript
import { QuizResult } from '../components/Quiz';

<QuizResult
  result={quizResult}
  onContinue={() => navigation.navigate('Dashboard')}
  onRetry={() => resetQuiz()}
/>
```

---

## 👶 CHILD COMPONENTS (2)

### 13. ChildCard
**Location**: `src/components/Child/ChildCard.js`

**Description**: Child profile card with avatar, stats, and dietary restrictions indicator.

**Props**:
```javascript
{
  child: object.isRequired,     // Child data
  onPress: func.isRequired,     // Tap handler
  showStats: bool               // Show rewards stats
}
```

**Usage Example**:
```javascript
import { ChildCard } from '../components/Child';

<ChildCard
  child={child}
  onPress={() => selectChild(child)}
  showStats
/>
```

---

### 14. ChildSelector
**Location**: `src/components/Child/ChildSelector.js`

**Description**: Horizontal scrolling child selector for picking active child.

**Props**:
```javascript
{
  children: array.isRequired,   // Array of children
  selectedChild: object,        // Currently selected child
  onSelect: func.isRequired,    // Selection handler
  label: string                 // Optional label
}
```

**Usage Example**:
```javascript
import { ChildSelector } from '../components/Child';

<ChildSelector
  children={children}
  selectedChild={selectedChild}
  onSelect={(child) => setSelectedChild(child)}
  label="Select Child"
/>
```

---

## 📊 REPORTS COMPONENTS (1)

### 15. StatCard
**Location**: `src/components/Reports/StatCard.js`

**Description**: Statistics display card with icon, value, trend, and optional tap action.

**Props**:
```javascript
{
  title: string.isRequired,     // Stat title
  value: string|number.isRequired, // Stat value
  subtitle: string,             // Additional info
  icon: string,                 // Material icon name
  color: string,                // Icon color
  trend: string,                // 'up' | 'down' | 'neutral'
  trendValue: string|number,    // Trend amount
  onPress: func                 // Optional tap handler
}
```

**Usage Example**:
```javascript
import { StatCard } from '../components/Reports';

<StatCard
  title="Meals Logged"
  value={42}
  icon="silverware-fork-knife"
  color="#6C63FF"
  trend="up"
  trendValue="12%"
  onPress={() => viewMealDetails()}
/>
```

---

## 🎨 COLOR PALETTE

All components use a consistent color scheme:

```javascript
const colors = {
  // Primary
  primary: '#6C63FF',      // Purple
  secondary: '#FF6B6B',    // Red/Pink
  
  // Status
  success: '#51CF66',      // Green
  warning: '#FFD93D',      // Yellow
  danger: '#FF6B6B',       // Red
  
  // Food Groups
  protein: '#FF6B6B',
  vegetables: '#51CF66',
  carbs: '#FFD93D',
  fruit: '#FF8787',
  dairy: '#74C0FC',
  fats: '#FFB946',
  
  // Neutrals
  background: '#F8F9FA',
  surface: '#FFFFFF',
  text: '#2D3436',
  textLight: '#636E72',
  border: '#DFE6E9',
  disabled: '#B2BEC3',
};
```

---

## 📁 IMPORT PATTERNS

### Import Individual Components
```javascript
import { Button, Input, Card } from '../components/Common';
import { FoodGroupSelector } from '../components/Meal';
import { VideoCard } from '../components/Video';
```

### Import from Master Index
```javascript
import {
  Button,
  Input,
  Card,
  FoodGroupSelector,
  VideoCard,
  QuizQuestion,
  ChildCard,
  StatCard
} from '../components';
```

### Import with Constants
```javascript
import { FoodGroupSelector, FOOD_GROUPS } from '../components/Meal';
import { MealTypeSelector, MEAL_TYPES } from '../components/Meal';
```

---

## 🎯 USAGE TIPS

### 1. Consistent Styling
All components follow the same design system. Use provided props for customization rather than overriding styles.

### 2. PropTypes Validation
Every component includes PropTypes. Check console warnings during development.

### 3. Responsive Design
Components adapt to different screen sizes. Test on both phone and tablet.

### 4. Accessibility
- Use semantic labels
- Ensure sufficient touch targets (44x44 minimum)
- Provide meaningful icon names

### 5. Performance
- Use FlatList for long lists
- Implement React.memo for complex components
- Optimize images with appropriate sizes

---

## 🔧 CUSTOMIZATION EXAMPLES

### Custom Button
```javascript
<Button
  title="Custom Button"
  onPress={handlePress}
  variant="primary"
  style={{ borderRadius: 20 }}
  textStyle={{ fontSize: 18 }}
/>
```

### Custom Card
```javascript
<Card
  elevation="large"
  padding="large"
  backgroundColor="#F5F4FF"
  style={{ borderWidth: 2, borderColor: '#6C63FF' }}
>
  <Text>Custom Card Content</Text>
</Card>
```

### Custom Input
```javascript
<Input
  label="Custom Input"
  value={value}
  onChangeText={setValue}
  icon="account"
  containerStyle={{ marginBottom: 30 }}
  style={{ fontSize: 18 }}
/>
```

---

## 📚 COMPONENT DEPENDENCIES

### Required Packages
```json
{
  "react-native-vector-icons": "^10.0.0",
  "prop-types": "^15.8.1"
}
```

### Setup Icons
```bash
# iOS
cd ios && pod install && cd ..

# Android - add to android/app/build.gradle
apply from: "../../node_modules/react-native-vector-icons/fonts.gradle"
```

---

## 🐛 TROUBLESHOOTING

### Icons Not Showing
1. Verify react-native-vector-icons is installed
2. Run `pod install` for iOS
3. Rebuild app

### Styles Not Applying
1. Check if custom styles override defaults
2. Verify StyleSheet.create usage
3. Check parent container styles

### PropTypes Warnings
1. Check required props are provided
2. Verify prop types match
3. Review console warnings

---

## ✅ COMPONENT CHECKLIST

Use this when building screens:

- [ ] Import components from correct path
- [ ] Provide all required props
- [ ] Handle onPress/onChange callbacks
- [ ] Test on iOS and Android
- [ ] Check PropTypes warnings
- [ ] Verify accessibility
- [ ] Test with real data
- [ ] Handle loading/error states
- [ ] Test on different screen sizes

---

## 🎉 SUMMARY

**You now have 15 production-ready components!**

### What's Included
✅ All common UI elements (Button, Input, Card, etc.)  
✅ Complete meal logging components  
✅ Video display components  
✅ Interactive quiz components  
✅ Child management components  
✅ Statistics display components  

### What to Do Next
1. Import components into your screens
2. Follow usage examples
3. Customize as needed
4. Test thoroughly
5. Build amazing features! 🚀

---

**Created**: October 28, 2025  
**Status**: Complete & Production Ready  
**Total Components**: 15  
**Lines of Code**: ~3,000+

**Happy Coding!** 🎉✨
