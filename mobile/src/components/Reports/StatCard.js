import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import PropTypes from 'prop-types';
import Card from '../Common/Card';

const StatCard = ({
  title,
  value,
  subtitle,
  icon,
  color = '#6C63FF',
  trend,
  trendValue,
  onPress,
}) => {
  const getTrendIcon = () => {
    if (trend === 'up') return 'trending-up';
    if (trend === 'down') return 'trending-down';
    return 'trending-neutral';
  };

  const getTrendColor = () => {
    if (trend === 'up') return '#51CF66';
    if (trend === 'down') return '#FF6B6B';
    return '#636E72';
  };

  return (
    <Card onPress={onPress} elevation="medium" padding="medium" style={styles.container}>
      <View style={styles.header}>
        {icon && (
          <View style={[styles.iconContainer, { backgroundColor: `${color}20` }]}>
            <Icon name={icon} size={28} color={color} />
          </View>
        )}
        {trend && (
          <Icon name={getTrendIcon()} size={20} color={getTrendColor()} />
        )}
      </View>

      <View style={styles.content}>
        <Text style={styles.value}>{value}</Text>
        <Text style={styles.title}>{title}</Text>
        
        {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
        
        {trend && trendValue && (
          <View style={styles.trendContainer}>
            <Text style={[styles.trendValue, { color: getTrendColor() }]}>
              {trend === 'up' ? '+' : trend === 'down' ? '-' : ''}
              {trendValue}
            </Text>
            <Text style={styles.trendLabel}>vs last period</Text>
          </View>
        )}
      </View>
    </Card>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    minHeight: 140,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    flex: 1,
  },
  value: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#2D3436',
    marginBottom: 4,
  },
  title: {
    fontSize: 14,
    color: '#636E72',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 12,
    color: '#B2BEC3',
  },
  trendContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  trendValue: {
    fontSize: 14,
    fontWeight: '600',
    marginRight: 4,
  },
  trendLabel: {
    fontSize: 11,
    color: '#636E72',
  },
});

StatCard.propTypes = {
  title: PropTypes.string.isRequired,
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
  subtitle: PropTypes.string,
  icon: PropTypes.string,
  color: PropTypes.string,
  trend: PropTypes.oneOf(['up', 'down', 'neutral']),
  trendValue: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  onPress: PropTypes.func,
};

export default StatCard;
