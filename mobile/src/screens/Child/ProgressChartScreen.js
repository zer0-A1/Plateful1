import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Animated,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {
  Card,
  LoadingSpinner,
  ProgressBar,
} from '../../components';
import { quizAPI, videoAPI } from '../../services/api';

const BADGE_DEFINITIONS = [
  { id: 'first-video', name: 'First Video', icon: 'play', color: '#6C63FF', requirement: 'Watch your first video' },
  { id: 'video-fan', name: 'Video Fan', icon: 'video-vintage', color: '#51CF66', requirement: 'Watch 5 videos' },
  { id: 'quiz-master', name: 'Quiz Master', icon: 'puzzle', color: '#FFD93D', requirement: 'Complete 3 quizzes' },
  { id: 'perfect-score', name: 'Perfect Score', icon: 'star-circle', color: '#FF6B6B', requirement: 'Get 100% on a quiz' },
  { id: 'learning-streak', name: 'Learning Streak', icon: 'fire', color: '#FFB946', requirement: 'Learn 3 days in a row' },
];

const ProgressChartScreen = ({ navigation, route }) => {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const [earnedBadges, setEarnedBadges] = useState([]);
  const [stickers, setStickers] = useState(0);

  // Animation
  const bounceAnim = new Animated.Value(1);

  useEffect(() => {
    loadProgressData();
    animateStickers();
  }, []);

  const loadProgressData = async () => {
    try {
      setLoading(true);
      const childId = route.params?.childId || 'demo-child';

      // Load quiz results
      const quizResults = await quizAPI.getQuizResults(childId);
      
      // Load watch history
      const watchHistory = await videoAPI.getWatchHistory(childId);

      // Calculate stats
      const totalStickers = quizResults.data.reduce(
        (sum, result) => sum + (result.stickersEarned || 0),
        0
      );

      const completedQuizzes = quizResults.data.length;
      const videosWatched = watchHistory.data.filter((w) => w.completed).length;
      const perfectScores = quizResults.data.filter((r) => r.percentage === 100).length;

      // Determine earned badges
      const badges = [];
      if (videosWatched >= 1) badges.push('first-video');
      if (videosWatched >= 5) badges.push('video-fan');
      if (completedQuizzes >= 3) badges.push('quiz-master');
      if (perfectScores >= 1) badges.push('perfect-score');

      setStats({
        videosWatched,
        completedQuizzes,
        averageScore: completedQuizzes > 0
          ? Math.round(
              quizResults.data.reduce((sum, r) => sum + r.percentage, 0) /
                completedQuizzes
            )
          : 0,
        perfectScores,
      });
      
      setStickers(totalStickers);
      setEarnedBadges(badges);
    } catch (error) {
      console.error('Error loading progress:', error);
    } finally {
      setLoading(false);
    }
  };

  const animateStickers = () => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(bounceAnim, {
          toValue: 1.1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(bounceAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    ).start();
  };

  const getBadgeInfo = (badgeId) => {
    return BADGE_DEFINITIONS.find((b) => b.id === badgeId);
  };

  if (loading) {
    return <LoadingSpinner fullScreen text="Loading progress..." />;
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>🏆 My Progress</Text>
        <Text style={styles.subtitle}>See how amazing you're doing!</Text>
      </View>

      {/* Sticker Collection */}
      <Card elevation="large" padding="large" style={styles.stickersCard}>
        <Text style={styles.stickersTitle}>⭐ My Sticker Collection</Text>
        <Animated.View
          style={[
            styles.stickerDisplay,
            { transform: [{ scale: bounceAnim }] },
          ]}
        >
          <Text style={styles.stickerCount}>{stickers}</Text>
          <Text style={styles.stickerLabel}>Stickers</Text>
        </Animated.View>
        <Text style={styles.stickersMessage}>
          Keep watching videos and taking quizzes to earn more!
        </Text>
      </Card>

      {/* Learning Stats */}
      <View style={styles.statsSection}>
        <Text style={styles.sectionTitle}>Learning Stats</Text>
        
        <Card elevation="medium" padding="medium" style={styles.statCard}>
          <View style={styles.statRow}>
            <Icon name="play-circle" size={32} color="#6C63FF" />
            <View style={styles.statInfo}>
              <Text style={styles.statValue}>{stats?.videosWatched || 0}</Text>
              <Text style={styles.statLabel}>Videos Watched</Text>
            </View>
          </View>
        </Card>

        <Card elevation="medium" padding="medium" style={styles.statCard}>
          <View style={styles.statRow}>
            <Icon name="puzzle" size={32} color="#51CF66" />
            <View style={styles.statInfo}>
              <Text style={styles.statValue}>{stats?.completedQuizzes || 0}</Text>
              <Text style={styles.statLabel}>Quizzes Completed</Text>
            </View>
          </View>
        </Card>

        {stats?.averageScore > 0 && (
          <Card elevation="medium" padding="medium" style={styles.statCard}>
            <View style={styles.statRow}>
              <Icon name="chart-line" size={32} color="#FFD93D" />
              <View style={styles.statInfo}>
                <Text style={styles.statValue}>{stats.averageScore}%</Text>
                <Text style={styles.statLabel}>Average Score</Text>
              </View>
            </View>
          </Card>
        )}
      </View>

      {/* Badge Collection */}
      <View style={styles.badgesSection}>
        <Text style={styles.sectionTitle}>🏅 Badge Collection</Text>
        <Text style={styles.badgeProgress}>
          {earnedBadges.length} of {BADGE_DEFINITIONS.length} badges earned
        </Text>
        
        <ProgressBar
          progress={(earnedBadges.length / BADGE_DEFINITIONS.length) * 100}
          height={8}
          color="#51CF66"
          showPercentage
          style={styles.progressBar}
        />

        <View style={styles.badgesGrid}>
          {BADGE_DEFINITIONS.map((badge) => {
            const isEarned = earnedBadges.includes(badge.id);
            return (
              <TouchableOpacity
                key={badge.id}
                style={[
                  styles.badgeCard,
                  isEarned && styles.badgeCardEarned,
                ]}
                activeOpacity={0.8}
              >
                <Card
                  elevation={isEarned ? 'medium' : 'small'}
                  padding="medium"
                  style={[
                    styles.badgeContent,
                    { backgroundColor: isEarned ? badge.color : '#F8F9FA' },
                  ]}
                >
                  <Icon
                    name={badge.icon}
                    size={40}
                    color={isEarned ? '#FFFFFF' : '#DFE6E9'}
                  />
                  <Text
                    style={[
                      styles.badgeName,
                      { color: isEarned ? '#FFFFFF' : '#B2BEC3' },
                    ]}
                  >
                    {badge.name}
                  </Text>
                  {isEarned && (
                    <View style={styles.earnedCheck}>
                      <Icon name="check-circle" size={20} color="#FFFFFF" />
                    </View>
                  )}
                </Card>
                {!isEarned && (
                  <Text style={styles.badgeRequirement}>
                    {badge.requirement}
                  </Text>
                )}
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* Encouragement */}
      <Card elevation="medium" padding="large" style={styles.encouragementCard}>
        <Text style={styles.encouragementText}>
          🌟 You're doing an amazing job! Keep learning and growing! 🌟
        </Text>
      </Card>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  header: {
    alignItems: 'center',
    marginBottom: 24,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#2D3436',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: '#636E72',
  },
  stickersCard: {
    backgroundColor: '#FFF9E6',
    alignItems: 'center',
    marginBottom: 24,
  },
  stickersTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2D3436',
    marginBottom: 20,
  },
  stickerDisplay: {
    alignItems: 'center',
    marginBottom: 16,
  },
  stickerCount: {
    fontSize: 64,
    fontWeight: 'bold',
    color: '#FFD93D',
  },
  stickerLabel: {
    fontSize: 18,
    fontWeight: '600',
    color: '#636E72',
  },
  stickersMessage: {
    fontSize: 14,
    color: '#636E72',
    textAlign: 'center',
  },
  statsSection: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2D3436',
    marginBottom: 12,
  },
  statCard: {
    marginBottom: 12,
  },
  statRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statInfo: {
    marginLeft: 16,
  },
  statValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#2D3436',
  },
  statLabel: {
    fontSize: 14,
    color: '#636E72',
  },
  badgesSection: {
    marginBottom: 24,
  },
  badgeProgress: {
    fontSize: 14,
    color: '#636E72',
    marginBottom: 8,
  },
  progressBar: {
    marginBottom: 20,
  },
  badgesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  badgeCard: {
    width: '48%',
    marginBottom: 16,
  },
  badgeCardEarned: {
    transform: [{ scale: 1.02 }],
  },
  badgeContent: {
    alignItems: 'center',
    minHeight: 120,
    justifyContent: 'center',
    position: 'relative',
  },
  badgeName: {
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
    marginTop: 8,
  },
  earnedCheck: {
    position: 'absolute',
    top: 8,
    right: 8,
  },
  badgeRequirement: {
    fontSize: 11,
    color: '#B2BEC3',
    textAlign: 'center',
    marginTop: 8,
  },
  encouragementCard: {
    backgroundColor: '#F5F4FF',
    alignItems: 'center',
  },
  encouragementText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#6C63FF',
    textAlign: 'center',
    lineHeight: 28,
  },
});

export default ProgressChartScreen;
