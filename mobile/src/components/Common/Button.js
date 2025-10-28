import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
  View,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import PropTypes from 'prop-types';

const Button = ({
  title,
  onPress,
  variant = 'primary',
  size = 'medium',
  disabled = false,
  loading = false,
  icon = null,
  iconPosition = 'left',
  fullWidth = false,
  style,
  textStyle,
}) => {
  const getButtonStyle = () => {
    const styles = [buttonStyles.base];

    // Variant styles
    switch (variant) {
      case 'primary':
        styles.push(buttonStyles.primary);
        break;
      case 'secondary':
        styles.push(buttonStyles.secondary);
        break;
      case 'success':
        styles.push(buttonStyles.success);
        break;
      case 'danger':
        styles.push(buttonStyles.danger);
        break;
      case 'outline':
        styles.push(buttonStyles.outline);
        break;
      case 'ghost':
        styles.push(buttonStyles.ghost);
        break;
      default:
        styles.push(buttonStyles.primary);
    }

    // Size styles
    switch (size) {
      case 'small':
        styles.push(buttonStyles.small);
        break;
      case 'medium':
        styles.push(buttonStyles.medium);
        break;
      case 'large':
        styles.push(buttonStyles.large);
        break;
    }

    // State styles
    if (disabled || loading) {
      styles.push(buttonStyles.disabled);
    }

    if (fullWidth) {
      styles.push(buttonStyles.fullWidth);
    }

    return styles;
  };

  const getTextStyle = () => {
    const styles = [buttonStyles.textBase];

    // Variant text styles
    switch (variant) {
      case 'primary':
      case 'secondary':
      case 'success':
      case 'danger':
        styles.push(buttonStyles.textLight);
        break;
      case 'outline':
      case 'ghost':
        styles.push(buttonStyles.textDark);
        break;
    }

    // Size text styles
    switch (size) {
      case 'small':
        styles.push(buttonStyles.textSmall);
        break;
      case 'medium':
        styles.push(buttonStyles.textMedium);
        break;
      case 'large':
        styles.push(buttonStyles.textLarge);
        break;
    }

    return styles;
  };

  const renderContent = () => {
    if (loading) {
      return (
        <ActivityIndicator
          color={variant === 'outline' || variant === 'ghost' ? '#6C63FF' : '#FFFFFF'}
          size="small"
        />
      );
    }

    return (
      <View style={buttonStyles.contentContainer}>
        {icon && iconPosition === 'left' && (
          <Icon
            name={icon}
            size={size === 'small' ? 16 : size === 'large' ? 24 : 20}
            color={variant === 'outline' || variant === 'ghost' ? '#6C63FF' : '#FFFFFF'}
            style={buttonStyles.iconLeft}
          />
        )}
        <Text style={[...getTextStyle(), textStyle]}>{title}</Text>
        {icon && iconPosition === 'right' && (
          <Icon
            name={icon}
            size={size === 'small' ? 16 : size === 'large' ? 24 : 20}
            color={variant === 'outline' || variant === 'ghost' ? '#6C63FF' : '#FFFFFF'}
            style={buttonStyles.iconRight}
          />
        )}
      </View>
    );
  };

  return (
    <TouchableOpacity
      style={[...getButtonStyle(), style]}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.7}
    >
      {renderContent()}
    </TouchableOpacity>
  );
};

const buttonStyles = StyleSheet.create({
  base: {
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
  },
  primary: {
    backgroundColor: '#6C63FF',
  },
  secondary: {
    backgroundColor: '#FF6B6B',
  },
  success: {
    backgroundColor: '#51CF66',
  },
  danger: {
    backgroundColor: '#FF6B6B',
  },
  outline: {
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: '#6C63FF',
  },
  ghost: {
    backgroundColor: 'transparent',
  },
  small: {
    height: 36,
    paddingHorizontal: 16,
  },
  medium: {
    height: 50,
    paddingHorizontal: 24,
  },
  large: {
    height: 60,
    paddingHorizontal: 32,
  },
  disabled: {
    opacity: 0.5,
  },
  fullWidth: {
    width: '100%',
  },
  contentContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  textBase: {
    fontWeight: 'bold',
  },
  textLight: {
    color: '#FFFFFF',
  },
  textDark: {
    color: '#6C63FF',
  },
  textSmall: {
    fontSize: 14,
  },
  textMedium: {
    fontSize: 16,
  },
  textLarge: {
    fontSize: 18,
  },
  iconLeft: {
    marginRight: 8,
  },
  iconRight: {
    marginLeft: 8,
  },
});

Button.propTypes = {
  title: PropTypes.string.isRequired,
  onPress: PropTypes.func.isRequired,
  variant: PropTypes.oneOf(['primary', 'secondary', 'success', 'danger', 'outline', 'ghost']),
  size: PropTypes.oneOf(['small', 'medium', 'large']),
  disabled: PropTypes.bool,
  loading: PropTypes.bool,
  icon: PropTypes.string,
  iconPosition: PropTypes.oneOf(['left', 'right']),
  fullWidth: PropTypes.bool,
  style: PropTypes.object,
  textStyle: PropTypes.object,
};

export default Button;
