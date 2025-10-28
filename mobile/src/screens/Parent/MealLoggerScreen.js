import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
  TouchableOpacity,
} from 'react-native';
import { useSelector } from 'react-redux';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {
  Button,
  Card,
  LoadingSpinner,
  FoodGroupSelector,
  FoodItemCard,
  MealTypeSelector,
  ChildSelector,
  FOOD_GROUPS,
} from '../../components';
import { childAPI, mealAPI, foodAPI } from '../../services/api';

const MealLoggerScreen = ({ navigation, route }) => {
  const { user } = useSelector((state) => state.auth);
  
  // State
  const [step, setStep] = useState(1); // 1: Select Child, 2: Meal Type, 3: Food Groups, 4: Foods, 5: Review
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  
  // Data
  const [children, setChildren] = useState([]);
  const [selectedChild, setSelectedChild] = useState(null);
  const [mealType, setMealType] = useState('');
  const [selectedFoodGroups, setSelectedFoodGroups] = useState([]);
  const [availableFoods, setAvailableFoods] = useState([]);
  const [selectedFoods, setSelectedFoods] = useState([]);

  // Load children on mount
  useEffect(() => {
    loadChildren();
    
    // If childId passed from route params, select that child
    if (route.params?.childId) {
      const childId = route.params.childId;
      loadChildren().then((childrenData) => {
        const child = childrenData.find((c) => c._id === childId);
        if (child) {
          setSelectedChild(child);
          setStep(2);
        }
      });
    }
  }, [route.params?.childId]);

  const loadChildren = async () => {
    try {
      setLoading(true);
      const response = await childAPI.getChildren();
      setChildren(response.data);
      return response.data;
    } catch (error) {
      Alert.alert('Error', 'Failed to load children');
      return [];
    } finally {
      setLoading(false);
    }
  };

  const loadFoodsForGroups = async () => {
    try {
      setLoading(true);
      const response = await foodAPI.searchFoods({
        foodGroups: selectedFoodGroups,
      });
      setAvailableFoods(response.data);
    } catch (error) {
      Alert.alert('Error', 'Failed to load foods');
    } finally {
      setLoading(false);
    }
  };

  const handleChildSelect = (child) => {
    setSelectedChild(child);
  };

  const handleMealTypeSelect = (type) => {
    setMealType(type);
  };

  const handleFoodGroupSelect = (group) => {
    const groupId = group.id;
    if (selectedFoodGroups.includes(groupId)) {
      setSelectedFoodGroups(selectedFoodGroups.filter((g) => g !== groupId));
    } else {
      setSelectedFoodGroups([...selectedFoodGroups, groupId]);
    }
  };

  const handleFoodToggle = (food) => {
    const isSelected = selectedFoods.some((f) => f._id === food._id);
    if (isSelected) {
      setSelectedFoods(selectedFoods.filter((f) => f._id !== food._id));
    } else {
      setSelectedFoods([...selectedFoods, food]);
    }
  };

  const handleNext = () => {
    if (step === 1 && !selectedChild) {
      Alert.alert('Selection Required', 'Please select a child');
      return;
    }
    if (step === 2 && !mealType) {
      Alert.alert('Selection Required', 'Please select a meal type');
      return;
    }
    if (step === 3 && selectedFoodGroups.length === 0) {
      Alert.alert('Selection Required', 'Please select at least one food group');
      return;
    }
    if (step === 4 && selectedFoods.length === 0) {
      Alert.alert('Selection Required', 'Please select at least one food');
      return;
    }

    if (step === 3) {
      // Load foods when moving from step 3 to 4
      loadFoodsForGroups();
    }

    setStep(step + 1);
  };

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  const handleSubmit = async () => {
    try {
      setSubmitting(true);

      // Prepare meal data
      const mealData = {
        childId: selectedChild._id,
        mealType,
        foodsServed: selectedFoods.map((food) => ({
          foodId: food._id,
          portionSize: 'medium', // Default, could add portion selection
          consumptionLevel: 'none', // Will be updated later
        })),
      };

      // Submit meal - Backend will auto-trigger videos!
      const response = await mealAPI.logMeal(mealData);
      
      const triggeredVideos = response.data.triggeredVideos || [];

      Alert.alert(
        'Meal Logged! 🎉',
        triggeredVideos.length > 0
          ? `${triggeredVideos.length} new video${triggeredVideos.length > 1 ? 's' : ''} available for ${selectedChild.name}!`
          : 'Meal has been logged successfully.',
        [
          {
            text: triggeredVideos.length > 0 ? 'Watch Videos' : 'Done',
            onPress: () => {
              if (triggeredVideos.length > 0) {
                // Navigate to child tab with video notification
                navigation.navigate('ChildTab', {
                  screen: 'ChildDashboard',
                  params: { 
                    childId: selectedChild._id,
                    newVideos: triggeredVideos,
                  },
                });
              } else {
                // Go back to parent dashboard
                navigation.navigate('Dashboard');
              }
            },
          },
        ]
      );

      // Reset form
      resetForm();
    } catch (error) {
      Alert.alert('Error', error.message || 'Failed to log meal');
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setStep(1);
    setSelectedChild(null);
    setMealType('');
    setSelectedFoodGroups([]);
    setAvailableFoods([]);
    setSelectedFoods([]);
  };

  // Render step content
  const renderStepContent = () => {
    switch (step) {
      case 1:
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>Select Child</Text>
            <Text style={styles.stepSubtitle}>
              Who is this meal for?
            </Text>
            <ChildSelector
              children={children}
              selectedChild={selectedChild}
              onSelect={handleChildSelect}
            />
          </View>
        );

      case 2:
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>Meal Type</Text>
            <Text style={styles.stepSubtitle}>
              What type of meal is this?
            </Text>
            <MealTypeSelector
              selectedType={mealType}
              onSelect={handleMealTypeSelect}
            />
          </View>
        );

      case 3:
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>Food Groups</Text>
            <Text style={styles.stepSubtitle}>
              Select the food groups in this meal
            </Text>
            <FoodGroupSelector
              selectedGroups={selectedFoodGroups}
              onSelectGroup={handleFoodGroupSelect}
            />
          </View>
        );

      case 4:
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>Select Foods</Text>
            <Text style={styles.stepSubtitle}>
              Choose the specific foods served
            </Text>
            {loading ? (
              <LoadingSpinner text="Loading foods..." />
            ) : availableFoods.length === 0 ? (
              <Card elevation="small" padding="large">
                <Text style={styles.emptyText}>
                  No foods found for selected groups
                </Text>
              </Card>
            ) : (
              <ScrollView style={styles.foodsList}>
                {availableFoods.map((food) => (
                  <FoodItemCard
                    key={food._id}
                    food={food}
                    isSelected={selectedFoods.some((f) => f._id === food._id)}
                    onPress={() => handleFoodToggle(food)}
                    showNutrition
                  />
                ))}
              </ScrollView>
            )}
          </View>
        );

      case 5:
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>Review & Submit</Text>
            <Text style={styles.stepSubtitle}>
              Confirm the meal details
            </Text>

            <Card elevation="medium" padding="medium" style={styles.reviewCard}>
              <View style={styles.reviewRow}>
                <Text style={styles.reviewLabel}>Child:</Text>
                <Text style={styles.reviewValue}>{selectedChild.name}</Text>
              </View>
              <View style={styles.reviewRow}>
                <Text style={styles.reviewLabel}>Meal Type:</Text>
                <Text style={styles.reviewValue}>{mealType}</Text>
              </View>
              <View style={styles.reviewRow}>
                <Text style={styles.reviewLabel}>Food Groups:</Text>
                <Text style={styles.reviewValue}>
                  {selectedFoodGroups.join(', ')}
                </Text>
              </View>
            </Card>

            <Text style={styles.sectionLabel}>Foods Selected ({selectedFoods.length})</Text>
            {selectedFoods.map((food) => (
              <Card key={food._id} elevation="small" padding="small" style={styles.foodSummary}>
                <Text style={styles.foodName}>{food.name}</Text>
              </Card>
            ))}

            <Card elevation="small" padding="medium" style={styles.infoCard}>
              <Icon name="information" size={20} color="#6C63FF" />
              <Text style={styles.infoText}>
                After logging, we'll check if any new educational videos are
                available for {selectedChild.name}!
              </Text>
            </Card>
          </View>
        );

      default:
        return null;
    }
  };

  if (loading && children.length === 0) {
    return <LoadingSpinner fullScreen text="Loading..." />;
  }

  return (
    <View style={styles.container}>
      {/* Progress */}
      <View style={styles.progressBar}>
        {[1, 2, 3, 4, 5].map((stepNum) => (
          <View
            key={stepNum}
            style={[
              styles.progressDot,
              stepNum <= step && styles.progressDotActive,
            ]}
          />
        ))}
      </View>

      {/* Content */}
      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {renderStepContent()}
      </ScrollView>

      {/* Navigation */}
      <View style={styles.navigation}>
        {step > 1 && (
          <Button
            title="Back"
            onPress={handleBack}
            variant="outline"
            size="large"
            icon="arrow-left"
            style={styles.navButton}
          />
        )}
        <Button
          title={step === 5 ? 'Submit Meal' : 'Next'}
          onPress={step === 5 ? handleSubmit : handleNext}
          variant="primary"
          size="large"
          icon={step === 5 ? 'check' : 'arrow-right'}
          iconPosition="right"
          loading={submitting}
          style={[styles.navButton, step === 1 && styles.navButtonFull]}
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
  progressBar: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 20,
    backgroundColor: '#FFFFFF',
  },
  progressDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#DFE6E9',
    marginHorizontal: 6,
  },
  progressDotActive: {
    backgroundColor: '#6C63FF',
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  stepContent: {
    flex: 1,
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
  foodsList: {
    maxHeight: 400,
  },
  reviewCard: {
    marginBottom: 20,
  },
  reviewRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F8F9FA',
  },
  reviewLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#636E72',
  },
  reviewValue: {
    fontSize: 14,
    color: '#2D3436',
    textTransform: 'capitalize',
  },
  sectionLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2D3436',
    marginBottom: 12,
  },
  foodSummary: {
    marginBottom: 8,
  },
  foodName: {
    fontSize: 14,
    color: '#2D3436',
  },
  infoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F4FF',
    marginTop: 20,
  },
  infoText: {
    fontSize: 12,
    color: '#6C63FF',
    marginLeft: 12,
    flex: 1,
  },
  emptyText: {
    textAlign: 'center',
    color: '#636E72',
  },
  navigation: {
    flexDirection: 'row',
    padding: 20,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#DFE6E9',
  },
  navButton: {
    flex: 1,
    marginHorizontal: 6,
  },
  navButtonFull: {
    marginHorizontal: 0,
  },
});

export default MealLoggerScreen;
