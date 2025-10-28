import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

// Child Screens
import ChildDashboardScreen from '../screens/Child/ChildDashboardScreen';
import VideoPlayerScreen from '../screens/Child/VideoPlayerScreen';
import ContentLibraryScreen from '../screens/Child/ContentLibraryScreen';
import ProgressChartScreen from '../screens/Child/ProgressChartScreen';

const Tab = createBottomTabNavigator();

const ChildNavigator = () => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;

          if (route.name === 'ChildHome') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === 'Videos') {
            iconName = focused ? 'play-circle' : 'play-circle-outline';
          } else if (route.name === 'Library') {
            iconName = focused ? 'book-open-page-variant' : 'book-open-outline';
          } else if (route.name === 'Progress') {
            iconName = focused ? 'star-circle' : 'star-circle-outline';
          }

          return <Icon name={iconName} size={size + 4} color={color} />;
        },
        tabBarActiveTintColor: '#FF6B6B',
        tabBarInactiveTintColor: '#B2BEC3',
        tabBarStyle: {
          height: 70,
          paddingBottom: 10,
          paddingTop: 10,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: 'bold',
        },
        headerStyle: {
          backgroundColor: '#FF6B6B',
        },
        headerTintColor: '#FFFFFF',
        headerTitleStyle: {
          fontWeight: 'bold',
          fontSize: 22,
        },
      })}
    >
      <Tab.Screen 
        name="ChildHome" 
        component={ChildDashboardScreen}
        options={{ title: 'Home' }}
      />
      <Tab.Screen 
        name="Videos" 
        component={VideoPlayerScreen}
        options={{ title: 'Watch' }}
      />
      <Tab.Screen 
        name="Library" 
        component={ContentLibraryScreen}
        options={{ title: 'Library' }}
      />
      <Tab.Screen 
        name="Progress" 
        component={ProgressChartScreen}
        options={{ title: 'My Stars' }}
      />
    </Tab.Navigator>
  );
};

export default ChildNavigator;
