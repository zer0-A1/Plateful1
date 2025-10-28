import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  Alert,
} from 'react-native';
import {
  Card,
  LoadingSpinner,
  EmptyState,
  StatCard,
  ChildSelector,
} from '../../components';
import { childAPI, mealAPI, videoAPI } from '../../services/api';

const ReportsScreen = ({ navigation, route }) => {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  
  const [children, setChildren] = useState([]);
  const [selectedChild, setSelectedChild] = useState(null);
  const [stats, setStats] = useState(null);

  useEffect(() => {
    loadData();
    
    // If childId passed from route
    if (route.params?.childId) {
      loadData().then(() => {
        const child = children.find((c) => c._id === route.params.childId);
        if (child) setSelectedChild(child);
      });
    }
  }, [route.params?.childId]);

  useEffect(() => {
    if (selectedChild) {
      loadChildStats();
    }
  }, [selectedChild]);

  const loadData = async () => {
    try {
      setLoading(true);
      const response = await childAPI.getChildren();
      setChildren(response.data);
      
      if (response.data.length > 0 && !selectedChild) {
        setSelectedChild(response.data[0]);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to load children');
    } finally {
      setLoading(false);
    }
  };

  const loadChildStats = async () => {
    if (!selectedChild) return;

    try {
      const [meals, watchHistory] = await Promise.all([
        mealAPI.getMealsByChild(selectedChild._id),
        videoAPI.getWatchHistory(selectedChild._id),
      ]);

      // Calculate stats
      const now = new Date();
      const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      
      const mealsThisWeek = meals.data.filter(
        (meal) => new Date(meal.dateTime) >= weekAgo
      ).length;
      
      const videosWatched = watchHistory.data.length;
      const completedVideos = watchHistory.data.filter(
        (w) => w.completed
      ).length;

      setStats({
        totalMeals: meals.data.length,
        mealsThisWeek,
        totalVideos: videosWatched,
        completedVideos,
        stickers: selectedChild.rewards?.totalStickers || 0,
        badges: selectedChild.rewards?.badges?.length || 0,
      });
    } catch (error) {
      Alert.alert('Error', 'Failed to load stats');
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    await loadChildStats();
    setRefreshing(false);
  };

  if (loading) {
    return <LoadingSpinner fullScreen text="Loading reports..." />;
  }

  if (children.length === 0) {
    return (
      <EmptyState
        icon="chart-line"
        title="No Reports Available"
        message="Add a child to start tracking their progress"
        actionText="Add Child"
        onAction={() => navigation.navigate('Onboarding')}
      />
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.scrollContent}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      <View style={styles.header}>
        <Text style={styles.title}>Progress Reports</Text>
        <Text style={styles.subtitle}>Track your child's nutrition journey</Text>
      </View>

      {/* Child Selector */}
      <ChildSelector
        children={children}
        selectedChild={selectedChild}
        onSelect={setSelectedChild}
        label="Select Child"
      />

      {selectedChild && stats && (
        <>
          {/* Meal Stats */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Meal Tracking</Text>
            <View style={styles.statsGrid}>
              <StatCard
                title="Total Meals"
                value={stats.totalMeals}
                icon="silverware-fork-knife"
                color="#FF6B6B"
              />
              <StatCard
                title="This Week"
                value={stats.mealsThisWeek}
                icon="calendar-week"
                color="#51CF66"
                trend="up"
                trendValue={`${stats.mealsThisWeek} meals`}
              />
            </View>
          </View>

          {/* Learning Stats */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Learning Progress</Text>
            <View style={styles.statsGrid}>
              <StatCard
                title="Videos Watched"
                value={stats.totalVideos}
                icon="play-circle"
                color="#6C63FF"
              />
              <StatCard
                title="Completed"
                value={stats.completedVideos}
                icon="check-circle"
                color="#51CF66"
              />
            </View>
          </View>

          {/* Rewards */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Rewards Earned</Text>
            <View style={styles.statsGrid}>
              <StatCard
                title="Stickers"
                value={stats.stickers}
                icon="star"
                color="#FFD93D"
              />
              <StatCard
                title="Badges"
                value={stats.badges}
                icon="medal"
                color="#FFB946"
              />
            </View>
          </View>

          {/* Food Groups Progress */}
          <Card elevation="medium" padding="large" style={styles.foodCard}>
            <Text style={styles.cardTitle}>Food Group Experience</Text>
            <Text style={styles.cardSubtitle}>
              Based on baseline assessment
            </Text>
            
            {selectedChild.baselineFoodExperience &&
              Object.entries(selectedChild.baselineFoodExperience).map(
                ([group, level]) => (
                  <View key={group} style={styles.foodGroupRow}>
                    <Text style={styles.foodGroupName}>{group}</Text>
                    <View style={styles.experienceBadge}>
                      <Text style={styles.experienceText}>{level}</Text>
                    </View>
                  </View>
                )
              )}
          </Card>

          {/* Recommendations */}
          <Card elevation="medium" padding="large" style={styles.recommendCard}>
            <Text style={styles.cardTitle}>Recommendations</Text>
            <Text style={styles.recommendText}>
              Keep up the great work! {selectedChild.name} is making excellent
              progress. Try introducing new vegetables this week to expand
              their palate.
            </Text>
          </Card>
        </>
      )}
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
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#2D3436',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: '#636E72',
  },
  section: {
    marginTop: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2D3436',
    marginBottom: 12,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  foodCard: {
    marginTop: 24,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2D3436',
    marginBottom: 4,
  },
  cardSubtitle: {
    fontSize: 12,
    color: '#636E72',
    marginBottom: 16,
  },
  foodGroupRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F8F9FA',
  },
  foodGroupName: {
    fontSize: 14,
    color: '#2D3436',
    textTransform: 'capitalize',
  },
  experienceBadge: {
    backgroundColor: '#F5F4FF',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  experienceText: {
    fontSize: 12,
    color: '#6C63FF',
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  recommendCard: {
    marginTop: 16,
    backgroundColor: '#F1FCF3',
  },
  recommendText: {
    fontSize: 14,
    color: '#636E72',
    lineHeight: 22,
  },
});

export default ReportsScreen;
