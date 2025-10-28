import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import PropTypes from 'prop-types';

const Card = ({
  children,
  onPress,
  style,
  elevation = 'medium',
  padding = 'medium',
  backgroundColor = '#FFFFFF',
}) => {
  const getElevationStyle = () => {
    switch (elevation) {
      case 'none':
        return styles.elevationNone;
      case 'small':
        return styles.elevationSmall;
      case 'medium':
        return styles.elevationMedium;
      case 'large':
        return styles.elevationLarge;
      default:
        return styles.elevationMedium;
    }
  };

  const getPaddingStyle = () => {
    switch (padding) {
      case 'none':
        return styles.paddingNone;
      case 'small':
        return styles.paddingSmall;
      case 'medium':
        return styles.paddingMedium;
      case 'large':
        return styles.paddingLarge;
      default:
        return styles.paddingMedium;
    }
  };

  const cardStyle = [
    styles.card,
    getElevationStyle(),
    getPaddingStyle(),
    { backgroundColor },
    style,
  ];

  if (onPress) {
    return (
      <TouchableOpacity
        style={cardStyle}
        onPress={onPress}
        activeOpacity={0.7}
      >
        {children}
      </TouchableOpacity>
    );
  }

  return <View style={cardStyle}>{children}</View>;
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    marginVertical: 8,
  },
  elevationNone: {
    shadowColor: 'transparent',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0,
    shadowRadius: 0,
    elevation: 0,
  },
  elevationSmall: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  elevationMedium: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  elevationLarge: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 5,
  },
  paddingNone: {
    padding: 0,
  },
  paddingSmall: {
    padding: 12,
  },
  paddingMedium: {
    padding: 20,
  },
  paddingLarge: {
    padding: 28,
  },
});

Card.propTypes = {
  children: PropTypes.node.isRequired,
  onPress: PropTypes.func,
  style: PropTypes.object,
  elevation: PropTypes.oneOf(['none', 'small', 'medium', 'large']),
  padding: PropTypes.oneOf(['none', 'small', 'medium', 'large']),
  backgroundColor: PropTypes.string,
};

export default Card;
