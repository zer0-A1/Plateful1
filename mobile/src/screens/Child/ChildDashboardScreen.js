import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Animated,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Card, Button, LoadingSpinner } from '../../components';
import { videoAPI, mealAPI } from '../../services/api';

const ChildDashboardScreen = ({ navigation, route }) => {
  const [loading, setLoading] = useState(true);
  const [childData, setChildData] = useState(null);
  const [newVideos, setNewVideos] = useState([]);
  const [stickers, setStickers] = useState(0);
  const [badges, setBadges] = useState([]);

  // Animation values
  const scaleAnim = new Animated.Value(1);

  useEffect(() => {
    loadChildData();
    
    // Check for new videos from navigation params
    if (route.params?.newVideos) {
      setNewVideos(route.params.newVideos);
      animateNewVideos();
    }
  }, [route.params]);

  const loadChildData = async () => {
    try {
      setLoading(true);
      // For now, using mock data - in production, get from route params or state
      const childId = route.params?.childId || 'demo-child';
      
      // Load child's recent activity
      const meals = await mealAPI.getMealsByChild(childId);
      const videos = await videoAPI.getWatchHistory(childId);
      
      // Mock child data
      setChildData({
        name: 'Demo Child',
        stickers: 15,
        badges: ['First Meal', 'Video Watcher'],
      });
      
      setStickers(15);
      setBadges(['First Meal', 'Video Watcher']);
    } catch (error) {
      console.error('Error loading child data:', error);
    } finally {
      setLoading(false);
    }
  };

  const animateNewVideos = () => {
    Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 1.1,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start();
  };

  if (loading) {
    return <LoadingSpinner fullScreen text="Loading..." />;
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
      {/* Welcome Header */}
      <View style={styles.header}>
        <Text style={styles.welcomeEmoji}>👋</Text>
        <Text style={styles.welcomeText}>
          Hi {childData?.name || 'there'}!
        </Text>
        <Text style={styles.subtitle}>Ready to learn something new?</Text>
      </View>

      {/* New Videos Alert */}
      {newVideos.length > 0 && (
        <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
          <TouchableOpacity
            onPress={() => navigation.navigate('VideoPlayer', { videos: newVideos })}
            activeOpacity={0.9}
          >
            <Card elevation="large" padding="large" style={styles.newVideosCard}>
              <View style={styles.newVideosContent}>
                <View style={styles.newVideosBadge}>
                  <Icon name="new-box" size={32} color="#FFFFFF" />
                </View>
                <View style={styles.newVideosText}>
                  <Text style={styles.newVideosTitle}>
                    🎉 New Videos Available!
                  </Text>
                  <Text style={styles.newVideosSubtitle}>
                    {newVideos.length} video{newVideos.length > 1 ? 's' : ''} ready to watch
                  </Text>
                </View>
                <Icon name="play-circle" size={40} color="#FFFFFF" />
              </View>
            </Card>
          </TouchableOpacity>
        </Animated.View>
      )}

      {/* Sticker Collection */}
      <Card elevation="medium" padding="large" style={styles.stickersCard}>
        <View style={styles.stickersHeader}>
          <Text style={styles.stickersTitle}>⭐ My Stickers</Text>
          <View style={styles.stickerBadge}>
            <Text style={styles.stickerCount}>{stickers}</Text>
          </View>
        </View>
        <Text style={styles.stickersSubtitle}>
          Keep watching videos to earn more!
        </Text>
        <View style={styles.stickersDisplay}>
          {Array.from({ length: Math.min(stickers, 10) }).map((_, i) => (
            <Icon key={i} name="star" size={32} color="#FFD93D" />
          ))}
          {stickers > 10 && (
            <Text style={styles.moreStickers}>+{stickers - 10}</Text>
          )}
        </View>
      </Card>

      {/* Quick Actions */}
      <View style={styles.actionsSection}>
        <Text style={styles.sectionTitle}>What do you want to do?</Text>
        
        <TouchableOpacity
          onPress={() => navigation.navigate('ContentLibrary')}
          activeOpacity={0.8}
        >
          <Card elevation="medium" padding="large" style={[styles.actionCard, styles.videoAction]}>
            <Icon name="play-circle" size={48} color="#FFFFFF" />
            <Text style={styles.actionTitle}>Watch Videos</Text>
            <Text style={styles.actionSubtitle}>Learn about food</Text>
          </Card>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => navigation.navigate('ProgressChart')}
          activeOpacity={0.8}
        >
          <Card elevation="medium" padding="large" style={[styles.actionCard, styles.progressAction]}>
            <Icon name="trophy" size={48} color="#FFFFFF" />
            <Text style={styles.actionTitle}>My Progress</Text>
            <Text style={styles.actionSubtitle}>See badges & stickers</Text>
          </Card>
        </TouchableOpacity>
      </View>

      {/* Recent Badges */}
      {badges.length > 0 && (
        <Card elevation="medium" padding="large" style={styles.badgesCard}>
          <Text style={styles.badgesTitle}>🏅 My Badges</Text>
          {badges.map((badge, index) => (
            <View key={index} style={styles.badgeItem}>
              <Icon name="medal" size={32} color="#FFB946" />
              <Text style={styles.badgeName}>{badge}</Text>
            </View>
          ))}
        </Card>
      )}

      {/* Encouragement */}
      <Card elevation="small" padding="large" style={styles.encouragementCard}>
        <Text style={styles.encouragementText}>
          🌟 You're doing great! Keep learning about healthy foods! 🌟
        </Text>
      </Card>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF9E6',
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  header: {
    alignItems: 'center',
    marginBottom: 24,
  },
  welcomeEmoji: {
    fontSize: 64,
    marginBottom: 8,
  },
  welcomeText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#2D3436',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: '#636E72',
  },
  newVideosCard: {
    backgroundColor: '#6C63FF',
    marginBottom: 20,
  },
  newVideosContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  newVideosBadge: {
    marginRight: 16,
  },
  newVideosText: {
    flex: 1,
  },
  newVideosTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  newVideosSubtitle: {
    fontSize: 14,
    color: '#FFFFFF',
    opacity: 0.9,
  },
  stickersCard: {
    backgroundColor: '#FFF9E6',
    marginBottom: 20,
  },
  stickersHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  stickersTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2D3436',
  },
  stickerBadge: {
    backgroundColor: '#FFD93D',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  stickerCount: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2D3436',
  },
  stickersSubtitle: {
    fontSize: 14,
    color: '#636E72',
    marginBottom: 16,
  },
  stickersDisplay: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    paddingVertical: 12,
  },
  moreStickers: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFD93D',
    marginLeft: 8,
  },
  actionsSection: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2D3436',
    marginBottom: 16,
  },
  actionCard: {
    alignItems: 'center',
    marginBottom: 12,
  },
  videoAction: {
    backgroundColor: '#6C63FF',
  },
  progressAction: {
    backgroundColor: '#51CF66',
  },
  actionTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginTop: 12,
  },
  actionSubtitle: {
    fontSize: 14,
    color: '#FFFFFF',
    opacity: 0.9,
    marginTop: 4,
  },
  badgesCard: {
    backgroundColor: '#FFF9E6',
    marginBottom: 20,
  },
  badgesTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2D3436',
    marginBottom: 16,
  },
  badgeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F8F9FA',
  },
  badgeName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#2D3436',
    marginLeft: 16,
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

export default ChildDashboardScreen;
