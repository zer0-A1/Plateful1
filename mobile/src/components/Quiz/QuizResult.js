import React from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import PropTypes from 'prop-types';
import Card from '../Common/Card';
import Button from '../Common/Button';

const QuizResult = ({ result, onContinue, onRetry }) => {
  const getScoreColor = (percentage) => {
    if (percentage >= 80) return '#51CF66';
    if (percentage >= 60) return '#FFD93D';
    return '#FF6B6B';
  };

  const getScoreMessage = (percentage) => {
    if (percentage >= 80) return 'Excellent work!';
    if (percentage >= 60) return 'Good job!';
    return 'Keep practicing!';
  };

  const renderStars = () => {
    const stars = [];
    const starCount = Math.ceil(result.percentage / 20); // 1-5 stars

    for (let i = 0; i < 5; i++) {
      stars.push(
        <Icon
          key={i}
          name={i < starCount ? 'star' : 'star-outline'}
          size={40}
          color={i < starCount ? '#FFD93D' : '#DFE6E9'}
          style={styles.star}
        />
      );
    }
    return stars;
  };

  return (
    <View style={styles.container}>
      {/* Score Circle */}
      <Card elevation="large" padding="large" style={styles.scoreCard}>
        <View style={styles.scoreCircle}>
          <Text
            style={[
              styles.scorePercentage,
              { color: getScoreColor(result.percentage) },
            ]}
          >
            {result.percentage}%
          </Text>
          <Text style={styles.scoreLabel}>Score</Text>
        </View>

        <View style={styles.starsContainer}>{renderStars()}</View>

        <Text style={styles.congratsMessage}>
          {getScoreMessage(result.percentage)}
        </Text>
      </Card>

      {/* Stats */}
      <Card elevation="medium" padding="large" style={styles.statsCard}>
        <Text style={styles.statsTitle}>Quiz Summary</Text>

        <View style={styles.statRow}>
          <View style={styles.statItem}>
            <Icon name="check-circle" size={24} color="#51CF66" />
            <Text style={styles.statValue}>{result.correctAnswers}</Text>
            <Text style={styles.statLabel}>Correct</Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.statItem}>
            <Icon name="close-circle" size={24} color="#FF6B6B" />
            <Text style={styles.statValue}>
              {result.totalQuestions - result.correctAnswers}
            </Text>
            <Text style={styles.statLabel}>Incorrect</Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.statItem}>
            <Icon name="file-document-outline" size={24} color="#6C63FF" />
            <Text style={styles.statValue}>{result.totalQuestions}</Text>
            <Text style={styles.statLabel}>Total</Text>
          </View>
        </View>
      </Card>

      {/* Rewards */}
      {result.stickersEarned > 0 && (
        <Card elevation="medium" padding="large" style={styles.rewardsCard}>
          <Icon name="star" size={60} color="#FFD93D" />
          <Text style={styles.rewardsTitle}>You Earned Stickers!</Text>
          <Text style={styles.rewardsValue}>+{result.stickersEarned}</Text>
          <Text style={styles.rewardsTotal}>
            Total Stickers: {result.totalStickers}
          </Text>
        </Card>
      )}

      {/* Badges */}
      {result.badgesEarned && result.badgesEarned.length > 0 && (
        <Card elevation="medium" padding="large" style={styles.badgesCard}>
          <Text style={styles.badgesTitle}>New Badges Unlocked! 🎉</Text>
          {result.badgesEarned.map((badge, index) => (
            <View key={index} style={styles.badgeItem}>
              <Icon name="medal" size={32} color="#6C63FF" />
              <Text style={styles.badgeName}>{badge.name}</Text>
            </View>
          ))}
        </Card>
      )}

      {/* Actions */}
      <View style={styles.actionsContainer}>
        <Button
          title="Continue"
          onPress={onContinue}
          variant="primary"
          size="large"
          fullWidth
          icon="arrow-right"
          iconPosition="right"
        />

        {result.percentage < 80 && (
          <Button
            title="Try Again"
            onPress={onRetry}
            variant="outline"
            size="large"
            fullWidth
            icon="refresh"
            style={styles.retryButton}
          />
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },
  scoreCard: {
    alignItems: 'center',
    marginBottom: 16,
  },
  scoreCircle: {
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: '#F8F9FA',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  scorePercentage: {
    fontSize: 56,
    fontWeight: 'bold',
  },
  scoreLabel: {
    fontSize: 16,
    color: '#636E72',
    marginTop: 4,
  },
  starsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 16,
  },
  star: {
    marginHorizontal: 4,
  },
  congratsMessage: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2D3436',
    textAlign: 'center',
  },
  statsCard: {
    marginBottom: 16,
  },
  statsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2D3436',
    marginBottom: 16,
    textAlign: 'center',
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#2D3436',
    marginTop: 8,
  },
  statLabel: {
    fontSize: 12,
    color: '#636E72',
    marginTop: 4,
  },
  divider: {
    width: 1,
    height: 60,
    backgroundColor: '#DFE6E9',
  },
  rewardsCard: {
    alignItems: 'center',
    backgroundColor: '#FFF9E6',
    marginBottom: 16,
  },
  rewardsTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2D3436',
    marginTop: 12,
  },
  rewardsValue: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#FFB946',
    marginTop: 8,
  },
  rewardsTotal: {
    fontSize: 14,
    color: '#636E72',
    marginTop: 4,
  },
  badgesCard: {
    alignItems: 'center',
    backgroundColor: '#F5F4FF',
    marginBottom: 16,
  },
  badgesTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2D3436',
    marginBottom: 16,
  },
  badgeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 8,
  },
  badgeName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6C63FF',
    marginLeft: 12,
  },
  actionsContainer: {
    marginTop: 8,
  },
  retryButton: {
    marginTop: 12,
  },
});

QuizResult.propTypes = {
  result: PropTypes.shape({
    percentage: PropTypes.number.isRequired,
    correctAnswers: PropTypes.number.isRequired,
    totalQuestions: PropTypes.number.isRequired,
    stickersEarned: PropTypes.number,
    totalStickers: PropTypes.number,
    badgesEarned: PropTypes.array,
  }).isRequired,
  onContinue: PropTypes.func.isRequired,
  onRetry: PropTypes.func,
};

export default QuizResult;
