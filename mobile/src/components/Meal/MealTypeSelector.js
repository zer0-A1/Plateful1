import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import PropTypes from 'prop-types';
import Card from '../Common/Card';

const MEAL_TYPES = [
  { id: 'breakfast', name: 'Breakfast', icon: 'food-croissant', color: '#FFB946' },
  { id: 'lunch', name: 'Lunch', icon: 'food', color: '#FF6B6B' },
  { id: 'dinner', name: 'Dinner', icon: 'food-variant', color: '#6C63FF' },
  { id: 'snack', name: 'Snack', icon: 'food-apple', color: '#51CF66' },
];

const MealTypeSelector = ({ selectedType, onSelect }) => {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Meal Type</Text>
      <View style={styles.optionsContainer}>
        {MEAL_TYPES.map((type) => (
          <TouchableOpacity
            key={type.id}
            onPress={() => onSelect(type.id)}
            style={styles.optionWrapper}
            activeOpacity={0.7}
          >
            <Card
              style={[
                styles.option,
                selectedType === type.id && styles.selectedOption,
                { borderColor: type.color },
              ]}
              elevation="small"
              padding="medium"
            >
              <Icon
                name={type.icon}
                size={32}
                color={selectedType === type.id ? type.color : '#636E72'}
              />
              <Text
                style={[
                  styles.optionText,
                  selectedType === type.id && { color: type.color },
                ]}
              >
                {type.name}
              </Text>
            </Card>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 16,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2D3436',
    marginBottom: 12,
  },
  optionsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  optionWrapper: {
    flex: 1,
    marginHorizontal: 4,
  },
  option: {
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  selectedOption: {
    borderWidth: 2,
    backgroundColor: '#F8F9FA',
  },
  optionText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#636E72',
    marginTop: 8,
  },
});

MealTypeSelector.propTypes = {
  selectedType: PropTypes.string,
  onSelect: PropTypes.func.isRequired,
};

export default MealTypeSelector;
export { MEAL_TYPES };
