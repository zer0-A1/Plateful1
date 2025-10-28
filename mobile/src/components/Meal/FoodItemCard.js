import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import PropTypes from 'prop-types';
import Card from '../Common/Card';

const FoodItemCard = ({ food, isSelected, onPress, showNutrition = false }) => {
  return (
    <Card
      onPress={onPress}
      style={[styles.container, isSelected && styles.selectedContainer]}
      elevation="small"
      padding="medium"
    >
      <View style={styles.content}>
        <View style={styles.leftSection}>
          <Text style={styles.foodName}>{food.name}</Text>
          {food.foodSubname && (
            <Text style={styles.foodSubname}>{food.foodSubname}</Text>
          )}
          {showNutrition && food.nutrition && (
            <View style={styles.nutritionRow}>
              <Text style={styles.nutritionText}>
                {food.nutrition.macros.calories} cal
              </Text>
              <Text style={styles.nutritionText}>•</Text>
              <Text style={styles.nutritionText}>
                P: {food.nutrition.macros.protein}g
              </Text>
            </View>
          )}
          {food.tags && food.tags.length > 0 && (
            <View style={styles.tagsRow}>
              {food.tags.slice(0, 2).map((tag, index) => (
                <View key={index} style={styles.tag}>
                  <Text style={styles.tagText}>{tag}</Text>
                </View>
              ))}
            </View>
          )}
        </View>

        <View style={styles.rightSection}>
          {isSelected ? (
            <View style={styles.selectedIcon}>
              <Icon name="check-circle" size={28} color="#51CF66" />
            </View>
          ) : (
            <View style={styles.unselectedIcon}>
              <Icon name="circle-outline" size={28} color="#DFE6E9" />
            </View>
          )}
        </View>
      </View>
    </Card>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 6,
  },
  selectedContainer: {
    borderWidth: 2,
    borderColor: '#51CF66',
    backgroundColor: '#F1FCF3',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  leftSection: {
    flex: 1,
    marginRight: 12,
  },
  rightSection: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  foodName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2D3436',
    marginBottom: 4,
  },
  foodSubname: {
    fontSize: 14,
    color: '#636E72',
    marginBottom: 4,
  },
  nutritionRow: {
    flexDirection: 'row',
    marginTop: 4,
  },
  nutritionText: {
    fontSize: 12,
    color: '#636E72',
    marginRight: 8,
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 8,
  },
  tag: {
    backgroundColor: '#E9ECEF',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginRight: 6,
    marginBottom: 4,
  },
  tagText: {
    fontSize: 11,
    color: '#636E72',
  },
  selectedIcon: {
    padding: 4,
  },
  unselectedIcon: {
    padding: 4,
  },
});

FoodItemCard.propTypes = {
  food: PropTypes.shape({
    _id: PropTypes.string,
    name: PropTypes.string.isRequired,
    foodSubname: PropTypes.string,
    nutrition: PropTypes.object,
    tags: PropTypes.array,
  }).isRequired,
  isSelected: PropTypes.bool,
  onPress: PropTypes.func.isRequired,
  showNutrition: PropTypes.bool,
};

export default FoodItemCard;
