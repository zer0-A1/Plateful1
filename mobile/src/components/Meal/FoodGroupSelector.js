import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, FlatList } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import PropTypes from 'prop-types';
import Card from '../Common/Card';

const FOOD_GROUPS = [
  {
    id: 'protein',
    name: 'Protein',
    color: '#FF6B6B',
    icon: 'food-drumstick',
    examples: 'Chicken, Fish, Beans',
  },
  {
    id: 'vegetables',
    name: 'Vegetables',
    color: '#51CF66',
    icon: 'food-carrot',
    examples: 'Broccoli, Carrots, Spinach',
  },
  {
    id: 'carbs',
    name: 'Carbs',
    color: '#FFD93D',
    icon: 'bread-slice',
    examples: 'Rice, Bread, Pasta',
  },
  {
    id: 'fruit',
    name: 'Fruit',
    color: '#FF8787',
    icon: 'food-apple',
    examples: 'Apples, Bananas, Berries',
  },
  {
    id: 'dairy',
    name: 'Dairy',
    color: '#74C0FC',
    icon: 'cup',
    examples: 'Milk, Cheese, Yogurt',
  },
  {
    id: 'fats',
    name: 'Healthy Fats',
    color: '#FFB946',
    icon: 'oil',
    examples: 'Avocado, Nuts, Olive Oil',
  },
];

const FoodGroupSelector = ({ selectedGroups = [], onSelectGroup }) => {
  const renderFoodGroup = ({ item }) => {
    const isSelected = selectedGroups.includes(item.id);

    return (
      <TouchableOpacity
        style={styles.foodGroupContainer}
        onPress={() => onSelectGroup(item)}
        activeOpacity={0.7}
      >
        <Card
          style={[
            styles.foodGroupCard,
            { backgroundColor: item.color },
            isSelected && styles.selectedCard,
          ]}
          elevation="medium"
          padding="medium"
        >
          <View style={styles.iconContainer}>
            <Icon name={item.icon} size={48} color="#FFFFFF" />
            {isSelected && (
              <View style={styles.checkmark}>
                <Icon name="check-circle" size={24} color="#FFFFFF" />
              </View>
            )}
          </View>
          <Text style={styles.foodGroupName}>{item.name}</Text>
          <Text style={styles.examples}>{item.examples}</Text>
        </Card>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Select Food Groups</Text>
      <Text style={styles.subtitle}>
        Choose the food groups you want to add to this meal
      </Text>

      <FlatList
        data={FOOD_GROUPS}
        renderItem={renderFoodGroup}
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperStyle={styles.row}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2D3436',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: '#636E72',
    marginBottom: 20,
  },
  row: {
    justifyContent: 'space-between',
  },
  foodGroupContainer: {
    flex: 1,
    marginHorizontal: 4,
    marginBottom: 8,
  },
  foodGroupCard: {
    alignItems: 'center',
    minHeight: 150,
    borderRadius: 20,
  },
  selectedCard: {
    borderWidth: 3,
    borderColor: '#FFFFFF',
  },
  iconContainer: {
    position: 'relative',
    marginBottom: 12,
  },
  checkmark: {
    position: 'absolute',
    top: -8,
    right: -8,
    backgroundColor: '#51CF66',
    borderRadius: 12,
  },
  foodGroupName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 4,
    textAlign: 'center',
  },
  examples: {
    fontSize: 11,
    color: '#FFFFFF',
    opacity: 0.9,
    textAlign: 'center',
  },
});

FoodGroupSelector.propTypes = {
  selectedGroups: PropTypes.array,
  onSelectGroup: PropTypes.func.isRequired,
};

export default FoodGroupSelector;
export { FOOD_GROUPS };
