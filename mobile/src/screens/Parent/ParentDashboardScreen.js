import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  Alert,
} from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {
  Button,
  Card,
  LoadingSpinner,
  EmptyState,
  StatCard,
  ChildCard,
} from '../../components';
import { childAPI, mealAPI } from '../../services/api';

const ParentDashboardScreen = ({ navigation }) => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);

  const [children, setChildren] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      
      // Load children
      const childrenResponse = await childAPI.getChildren();
      setChildren(childrenResponse.data);

      // Load stats if children exist
      if (childrenResponse.data.length > 0) {
        const statsData = await Promise.all(
          childrenResponse.data.map(async (child) => {
            const meals = await mealAPI.getMealsByChild(child._id);
            return {
              childId: child._id,
              mealCount: meals.data.length,
            };
          })
        );
        
        setStats(statsData);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadDashboardData();
    setRefreshing(false);
  };

  const handleChildPress = (child) => {
    // Navigate to child details or switch to child mode
    Alert.alert(
      child.name,
      'What would you like to do?',
      [
        {
          text: 'Log Meal',
          onPress: () => navigation.navigate('MealLogger', { childId: child._id }),
        },
        {
          text: 'View Progress',
          onPress: () => navigation.navigate('Reports', { childId: child._id }),
        },
        { text: 'Cancel', style: 'cancel' },
      ]
    );
  };

  const handleAddChild = () => {
    navigation.navigate('Onboarding');
  };

  if (loading) {
    return <LoadingSpinner fullScreen text="Loading dashboard..." />;
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.scrollContent}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Hello, {user?.name}! 👋</Text>
          <Text style={styles.subGreeting}>Welcome back to Plateful</Text>
        </View>
      </View>

      {/* Quick Actions */}
      <Card elevation="medium" padding="medium" style={styles.quickActions}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.actionsRow}>
          <Button
            title="Log Meal"
            onPress={() => navigation.navigate('MealLogger')}
            variant="primary"
            icon="silverware-fork-knife"
            style={styles.actionButton}
          />
          <Button
            title="View Reports"
            onPress={() => navigation.navigate('Reports')}
            variant="outline"
            icon="chart-line"
            style={styles.actionButton}
          />
        </View>
      </Card>

      {/* Today's Stats */}
      {children.length > 0 && (
        <View style={styles.statsSection}>
          <Text style={styles.sectionTitle}>Today's Overview</Text>
          <View style={styles.statsGrid}>
            <StatCard
              title="Children"
              value={children.length}
              icon="account-child"
              color="#6C63FF"
            />
            <StatCard
              title="Meals Today"
              value={stats?.reduce((sum, s) => sum + s.mealCount, 0) || 0}
              icon="food"
              color="#51CF66"
            />
          </View>
        </View>
      )}

      {/* Children List */}
      <View style={styles.childrenSection}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Your Children</Text>
          <Button
            title="Add Child"
            onPress={handleAddChild}
            variant="ghost"
            size="small"
            icon="plus"
          />
        </View>

        {children.length === 0 ? (
          <EmptyState
            icon="account-child"
            title="No children added yet"
            message="Start by adding your first child to begin tracking their nutrition journey"
            actionText="Add Your First Child"
            onAction={handleAddChild}
          />
        ) : (
          children.map((child) => (
            <ChildCard
              key={child._id}
              child={child}
              onPress={() => handleChildPress(child)}
              showStats
            />
          ))
        )}
      </View>

      {/* Tips Card */}
      <Card elevation="medium" padding="large" style={styles.tipsCard}>
        <View style={styles.tipsHeader}>
          <Icon name="lightbulb-on" size={32} color="#FFD93D" />
          <Text style={styles.tipsTitle}>Nutrition Tip</Text>
        </View>
        <Text style={styles.tipsText}>
          Consistency is key! Try to log meals at the same time each day to build
          healthy habits with your child.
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  greeting: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#2D3436',
    marginBottom: 4,
  },
  subGreeting: {
    fontSize: 14,
    color: '#636E72',
  },
  quickActions: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2D3436',
    marginBottom: 16,
  },
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  actionButton: {
    flex: 1,
    marginHorizontal: 4,
  },
  statsSection: {
    marginBottom: 24,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  childrenSection: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  tipsCard: {
    backgroundColor: '#FFF9E6',
    marginBottom: 20,
  },
  tipsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  tipsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2D3436',
    marginLeft: 12,
  },
  tipsText: {
    fontSize: 14,
    color: '#636E72',
    lineHeight: 22,
  },
});

export default ParentDashboardScreen;
