import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useDispatch } from 'react-redux';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Button, Input, Card, ProgressBar } from '../../components';
import { childAPI } from '../../services/api';

const STEPS = [
  { id: 1, title: 'Welcome', icon: 'hand-wave' },
  { id: 2, title: 'Child Info', icon: 'account-child' },
  { id: 3, title: 'Food Baseline', icon: 'food-apple' },
  { id: 4, title: 'Restrictions', icon: 'alert-circle' },
];

const FOOD_GROUPS = ['protein', 'vegetables', 'carbs', 'fruit', 'dairy', 'fats'];

const OnboardingScreen = ({ navigation }) => {
  const dispatch = useDispatch();
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);

  const [childData, setChildData] = useState({
    name: '',
    age: '',
    gender: '',
    baselineFoodExperience: {
      protein: 'never',
      vegetables: 'never',
      carbs: 'never',
      fruit: 'never',
      dairy: 'never',
      fats: 'never',
    },
    dietaryRestrictions: {
      allergies: [],
      cultural: [],
      preferences: [],
    },
  });

  const [errors, setErrors] = useState({});

  const validateStep = () => {
    const newErrors = {};

    if (currentStep === 2) {
      if (!childData.name.trim()) {
        newErrors.name = 'Name is required';
      }
      if (!childData.age) {
        newErrors.age = 'Age is required';
      }
      if (!childData.gender) {
        newErrors.gender = 'Please select gender';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (currentStep === 2 && !validateStep()) {
      return;
    }

    if (currentStep < STEPS.length) {
      setCurrentStep(currentStep + 1);
    } else {
      handleComplete();
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleComplete = async () => {
    setLoading(true);
    try {
      await childAPI.createChild(childData);
      Alert.alert(
        'Success!',
        `${childData.name} has been added to your account.`,
        [{ text: 'Get Started', onPress: () => navigation.replace('App') }]
      );
    } catch (error) {
      Alert.alert('Error', error.message || 'Failed to create child profile');
    } finally {
      setLoading(false);
    }
  };

  const setFoodExperience = (foodGroup, level) => {
    setChildData((prev) => ({
      ...prev,
      baselineFoodExperience: {
        ...prev.baselineFoodExperience,
        [foodGroup]: level,
      },
    }));
  };

  const toggleAllergy = (allergy) => {
    setChildData((prev) => ({
      ...prev,
      dietaryRestrictions: {
        ...prev.dietaryRestrictions,
        allergies: prev.dietaryRestrictions.allergies.includes(allergy)
          ? prev.dietaryRestrictions.allergies.filter((a) => a !== allergy)
          : [...prev.dietaryRestrictions.allergies, allergy],
      },
    }));
  };

  const renderWelcome = () => (
    <View style={styles.stepContent}>
      <Icon name="hand-wave" size={80} color="#6C63FF" />
      <Text style={styles.welcomeTitle}>Welcome to Plateful!</Text>
      <Text style={styles.welcomeText}>
        Let's set up your child's profile so we can personalize their nutrition
        journey. This will only take a few minutes.
      </Text>

      <Card elevation="medium" padding="medium" style={styles.featureCard}>
        <View style={styles.feature}>
          <Icon name="food-apple" size={32} color="#51CF66" />
          <View style={styles.featureText}>
            <Text style={styles.featureTitle}>Track Meals</Text>
            <Text style={styles.featureDescription}>
              Log what your child eats daily
            </Text>
          </View>
        </View>
      </Card>

      <Card elevation="medium" padding="medium" style={styles.featureCard}>
        <View style={styles.feature}>
          <Icon name="play-circle" size={32} color="#6C63FF" />
          <View style={styles.featureText}>
            <Text style={styles.featureTitle}>Watch Videos</Text>
            <Text style={styles.featureDescription}>
              Educational content for kids
            </Text>
          </View>
        </View>
      </Card>

      <Card elevation="medium" padding="medium" style={styles.featureCard}>
        <View style={styles.feature}>
          <Icon name="trophy" size={32} color="#FFD93D" />
          <View style={styles.featureText}>
            <Text style={styles.featureTitle}>Earn Rewards</Text>
            <Text style={styles.featureDescription}>
              Stickers and badges for learning
            </Text>
          </View>
        </View>
      </Card>
    </View>
  );

  const renderChildInfo = () => (
    <View style={styles.stepContent}>
      <Text style={styles.stepTitle}>Tell us about your child</Text>
      <Text style={styles.stepSubtitle}>
        This helps us personalize recommendations
      </Text>

      <Input
        label="Child's Name"
        value={childData.name}
        onChangeText={(value) =>
          setChildData({ ...childData, name: value })
        }
        placeholder="Enter name"
        error={errors.name}
        icon="account-child"
      />

      <Input
        label="Age (in months)"
        value={childData.age}
        onChangeText={(value) =>
          setChildData({ ...childData, age: value })
        }
        placeholder="e.g., 18"
        error={errors.age}
        keyboardType="numeric"
        icon="calendar"
      />

      <Text style={styles.label}>Gender</Text>
      <View style={styles.genderButtons}>
        <TouchableOpacity
          style={[
            styles.genderButton,
            childData.gender === 'male' && styles.genderButtonSelected,
          ]}
          onPress={() => setChildData({ ...childData, gender: 'male' })}
        >
          <Icon
            name="human-male"
            size={32}
            color={childData.gender === 'male' ? '#6C63FF' : '#636E72'}
          />
          <Text
            style={[
              styles.genderText,
              childData.gender === 'male' && styles.genderTextSelected,
            ]}
          >
            Male
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.genderButton,
            childData.gender === 'female' && styles.genderButtonSelected,
          ]}
          onPress={() => setChildData({ ...childData, gender: 'female' })}
        >
          <Icon
            name="human-female"
            size={32}
            color={childData.gender === 'female' ? '#6C63FF' : '#636E72'}
          />
          <Text
            style={[
              styles.genderText,
              childData.gender === 'female' && styles.genderTextSelected,
            ]}
          >
            Female
          </Text>
        </TouchableOpacity>
      </View>
      {errors.gender && <Text style={styles.errorText}>{errors.gender}</Text>}
    </View>
  );

  const renderFoodBaseline = () => (
    <View style={styles.stepContent}>
      <Text style={styles.stepTitle}>Food Experience Baseline</Text>
      <Text style={styles.stepSubtitle}>
        How much experience does your child have with each food group?
      </Text>

      {FOOD_GROUPS.map((group) => (
        <Card key={group} elevation="small" padding="medium" style={styles.foodCard}>
          <Text style={styles.foodGroupName}>{group}</Text>
          <View style={styles.experienceButtons}>
            {['never', 'rarely', 'sometimes', 'often'].map((level) => (
              <TouchableOpacity
                key={level}
                style={[
                  styles.experienceButton,
                  childData.baselineFoodExperience[group] === level &&
                    styles.experienceButtonSelected,
                ]}
                onPress={() => setFoodExperience(group, level)}
              >
                <Text
                  style={[
                    styles.experienceText,
                    childData.baselineFoodExperience[group] === level &&
                      styles.experienceTextSelected,
                  ]}
                >
                  {level}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </Card>
      ))}
    </View>
  );

  const renderRestrictions = () => {
    const commonAllergies = [
      'Dairy',
      'Eggs',
      'Peanuts',
      'Tree Nuts',
      'Soy',
      'Wheat',
      'Fish',
      'Shellfish',
    ];

    return (
      <View style={styles.stepContent}>
        <Text style={styles.stepTitle}>Dietary Restrictions</Text>
        <Text style={styles.stepSubtitle}>
          Select any allergies or restrictions (optional)
        </Text>

        <Text style={styles.sectionLabel}>Common Allergies</Text>
        <View style={styles.allergyGrid}>
          {commonAllergies.map((allergy) => (
            <TouchableOpacity
              key={allergy}
              style={[
                styles.allergyChip,
                childData.dietaryRestrictions.allergies.includes(allergy) &&
                  styles.allergyChipSelected,
              ]}
              onPress={() => toggleAllergy(allergy)}
            >
              <Text
                style={[
                  styles.allergyText,
                  childData.dietaryRestrictions.allergies.includes(allergy) &&
                    styles.allergyTextSelected,
                ]}
              >
                {allergy}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.infoText}>
          Don't worry, you can always update this later in settings.
        </Text>
      </View>
    );
  };

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return renderWelcome();
      case 2:
        return renderChildInfo();
      case 3:
        return renderFoodBaseline();
      case 4:
        return renderRestrictions();
      default:
        return null;
    }
  };

  return (
    <View style={styles.container}>
      {/* Progress */}
      <View style={styles.progressContainer}>
        <ProgressBar
          progress={(currentStep / STEPS.length) * 100}
          height={6}
          color="#6C63FF"
        />
        <Text style={styles.progressText}>
          Step {currentStep} of {STEPS.length}
        </Text>
      </View>

      {/* Content */}
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {renderStep()}
      </ScrollView>

      {/* Navigation */}
      <View style={styles.navigation}>
        {currentStep > 1 && (
          <Button
            title="Back"
            onPress={handleBack}
            variant="outline"
            size="large"
            icon="arrow-left"
            style={styles.backButton}
          />
        )}
        <Button
          title={currentStep === STEPS.length ? 'Complete' : 'Next'}
          onPress={handleNext}
          variant="primary"
          size="large"
          icon={currentStep === STEPS.length ? 'check' : 'arrow-right'}
          iconPosition="right"
          loading={loading}
          style={styles.nextButton}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  progressContainer: {
    padding: 20,
    paddingTop: 60,
    backgroundColor: '#FFFFFF',
  },
  progressText: {
    fontSize: 12,
    color: '#636E72',
    marginTop: 8,
    textAlign: 'center',
  },
  scrollContent: {
    flexGrow: 1,
    padding: 20,
  },
  stepContent: {
    flex: 1,
  },
  welcomeTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#2D3436',
    marginTop: 24,
    marginBottom: 12,
    textAlign: 'center',
  },
  welcomeText: {
    fontSize: 16,
    color: '#636E72',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 32,
  },
  featureCard: {
    marginBottom: 12,
  },
  feature: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  featureText: {
    marginLeft: 16,
    flex: 1,
  },
  featureTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2D3436',
    marginBottom: 4,
  },
  featureDescription: {
    fontSize: 14,
    color: '#636E72',
  },
  stepTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2D3436',
    marginBottom: 8,
  },
  stepSubtitle: {
    fontSize: 14,
    color: '#636E72',
    marginBottom: 24,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2D3436',
    marginBottom: 12,
  },
  genderButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  genderButton: {
    flex: 1,
    alignItems: 'center',
    padding: 20,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#DFE6E9',
    backgroundColor: '#FFFFFF',
    marginHorizontal: 6,
  },
  genderButtonSelected: {
    borderColor: '#6C63FF',
    backgroundColor: '#F5F4FF',
  },
  genderText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#636E72',
    marginTop: 8,
  },
  genderTextSelected: {
    color: '#6C63FF',
  },
  foodCard: {
    marginBottom: 12,
  },
  foodGroupName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2D3436',
    marginBottom: 12,
    textTransform: 'capitalize',
  },
  experienceButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  experienceButton: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#DFE6E9',
    backgroundColor: '#F8F9FA',
    marginHorizontal: 2,
  },
  experienceButtonSelected: {
    borderColor: '#6C63FF',
    backgroundColor: '#F5F4FF',
  },
  experienceText: {
    fontSize: 11,
    color: '#636E72',
    textAlign: 'center',
    textTransform: 'capitalize',
  },
  experienceTextSelected: {
    color: '#6C63FF',
    fontWeight: '600',
  },
  sectionLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2D3436',
    marginBottom: 12,
  },
  allergyGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 24,
  },
  allergyChip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#DFE6E9',
    backgroundColor: '#F8F9FA',
    marginRight: 8,
    marginBottom: 8,
  },
  allergyChipSelected: {
    borderColor: '#FF6B6B',
    backgroundColor: '#FFF1F0',
  },
  allergyText: {
    fontSize: 14,
    color: '#636E72',
  },
  allergyTextSelected: {
    color: '#FF6B6B',
    fontWeight: '600',
  },
  infoText: {
    fontSize: 12,
    color: '#B2BEC3',
    textAlign: 'center',
    fontStyle: 'italic',
  },
  navigation: {
    flexDirection: 'row',
    padding: 20,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#DFE6E9',
  },
  backButton: {
    flex: 1,
    marginRight: 12,
  },
  nextButton: {
    flex: 2,
  },
  errorText: {
    fontSize: 12,
    color: '#FF6B6B',
    marginTop: 4,
  },
});

export default OnboardingScreen;
