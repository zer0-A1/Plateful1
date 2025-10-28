import React from 'react';
import { View, ActivityIndicator, Text, StyleSheet } from 'react-native';
import PropTypes from 'prop-types';

const LoadingSpinner = ({
  size = 'large',
  color = '#6C63FF',
  text,
  fullScreen = false,
}) => {
  if (fullScreen) {
    return (
      <View style={styles.fullScreenContainer}>
        <ActivityIndicator size={size} color={color} />
        {text && <Text style={styles.text}>{text}</Text>}
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ActivityIndicator size={size} color={color} />
      {text && <Text style={styles.text}>{text}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fullScreenContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F8F9FA',
  },
  text: {
    marginTop: 12,
    fontSize: 14,
    color: '#636E72',
    textAlign: 'center',
  },
});

LoadingSpinner.propTypes = {
  size: PropTypes.oneOf(['small', 'large']),
  color: PropTypes.string,
  text: PropTypes.string,
  fullScreen: PropTypes.bool,
};

export default LoadingSpinner;
