import React from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import PropTypes from 'prop-types';
import Card from '../Common/Card';

const ChildCard = ({ child, onPress, showStats = true }) => {
  const getAgeDisplay = (age) => {
    if (age.includes('mons')) {
      return age.replace('mons', 'months');
    }
    return `${age} years`;
  };

  const getInitials = (name) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .substring(0, 2);
  };

  return (
    <Card onPress={onPress} elevation="medium" padding="medium">
      <View style={styles.container}>
        {/* Profile Picture */}
        <View style={styles.leftSection}>
          {child.profilePicture ? (
            <Image
              source={{ uri: child.profilePicture }}
              style={styles.profilePicture}
            />
          ) : (
            <View style={styles.avatarPlaceholder}>
              <Text style={styles.avatarText}>{getInitials(child.name)}</Text>
            </View>
          )}
        </View>

        {/* Child Info */}
        <View style={styles.middleSection}>
          <Text style={styles.name}>{child.name}</Text>
          <Text style={styles.age}>{getAgeDisplay(child.age)}</Text>

          {showStats && child.rewards && (
            <View style={styles.statsRow}>
              <View style={styles.statItem}>
                <Icon name="star" size={16} color="#FFD93D" />
                <Text style={styles.statText}>
                  {child.rewards.totalStickers} stickers
                </Text>
              </View>

              {child.rewards.badges && child.rewards.badges.length > 0 && (
                <>
                  <Text style={styles.statDivider}>•</Text>
                  <View style={styles.statItem}>
                    <Icon name="medal" size={16} color="#6C63FF" />
                    <Text style={styles.statText}>
                      {child.rewards.badges.length} badges
                    </Text>
                  </View>
                </>
              )}
            </View>
          )}
        </View>

        {/* Arrow */}
        <View style={styles.rightSection}>
          <Icon name="chevron-right" size={24} color="#DFE6E9" />
        </View>
      </View>

      {/* Additional Info */}
      {child.dietaryRestrictions &&
        (child.dietaryRestrictions.allergies.length > 0 ||
          child.dietaryRestrictions.cultural.length > 0) && (
          <View style={styles.restrictionsContainer}>
            <Icon name="alert-circle-outline" size={14} color="#FF6B6B" />
            <Text style={styles.restrictionsText}>
              Has dietary restrictions
            </Text>
          </View>
        )}
    </Card>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  leftSection: {
    marginRight: 16,
  },
  profilePicture: {
    width: 60,
    height: 60,
    borderRadius: 30,
  },
  avatarPlaceholder: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#6C63FF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  middleSection: {
    flex: 1,
  },
  name: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2D3436',
    marginBottom: 4,
  },
  age: {
    fontSize: 14,
    color: '#636E72',
    marginBottom: 8,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statText: {
    fontSize: 12,
    color: '#636E72',
    marginLeft: 4,
  },
  statDivider: {
    fontSize: 12,
    color: '#DFE6E9',
    marginHorizontal: 8,
  },
  rightSection: {
    justifyContent: 'center',
  },
  restrictionsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#DFE6E9',
  },
  restrictionsText: {
    fontSize: 12,
    color: '#FF6B6B',
    marginLeft: 6,
  },
});

ChildCard.propTypes = {
  child: PropTypes.shape({
    _id: PropTypes.string,
    name: PropTypes.string.isRequired,
    age: PropTypes.string.isRequired,
    profilePicture: PropTypes.string,
    rewards: PropTypes.object,
    dietaryRestrictions: PropTypes.object,
  }).isRequired,
  onPress: PropTypes.func.isRequired,
  showStats: PropTypes.bool,
};

export default ChildCard;
