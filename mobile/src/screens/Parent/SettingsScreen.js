import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { logout } from '../../store/slices/authSlice';
import { Card, Button } from '../../components';

const SettingsScreen = ({ navigation }) => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: () => dispatch(logout()),
        },
      ]
    );
  };

  const SettingItem = ({ icon, title, subtitle, onPress, rightIcon = 'chevron-right' }) => (
    <TouchableOpacity onPress={onPress} activeOpacity={0.7}>
      <Card elevation="small" padding="medium" style={styles.settingItem}>
        <View style={styles.settingContent}>
          <View style={styles.settingLeft}>
            <View style={styles.iconContainer}>
              <Icon name={icon} size={24} color="#6C63FF" />
            </View>
            <View style={styles.settingText}>
              <Text style={styles.settingTitle}>{title}</Text>
              {subtitle && <Text style={styles.settingSubtitle}>{subtitle}</Text>}
            </View>
          </View>
          {rightIcon && (
            <Icon name={rightIcon} size={24} color="#DFE6E9" />
          )}
        </View>
      </Card>
    </TouchableOpacity>
  );

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
      {/* Profile Section */}
      <Card elevation="medium" padding="large" style={styles.profileCard}>
        <View style={styles.profileInfo}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {user?.name?.charAt(0).toUpperCase()}
            </Text>
          </View>
          <View style={styles.profileDetails}>
            <Text style={styles.profileName}>{user?.name}</Text>
            <Text style={styles.profileEmail}>{user?.email}</Text>
          </View>
        </View>
        <Button
          title="Edit Profile"
          onPress={() => Alert.alert('Coming Soon', 'Profile editing will be available soon')}
          variant="outline"
          size="small"
        />
      </Card>

      {/* Account Settings */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Account</Text>
        
        <SettingItem
          icon="account-edit"
          title="Edit Profile"
          subtitle="Update your name and email"
          onPress={() => Alert.alert('Coming Soon')}
        />
        
        <SettingItem
          icon="lock-reset"
          title="Change Password"
          subtitle="Update your password"
          onPress={() => Alert.alert('Coming Soon')}
        />
        
        <SettingItem
          icon="account-multiple"
          title="Manage Children"
          subtitle="Add or edit child profiles"
          onPress={() => navigation.navigate('Dashboard')}
        />
      </View>

      {/* App Settings */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>App Settings</Text>
        
        <SettingItem
          icon="bell"
          title="Notifications"
          subtitle="Manage notification preferences"
          onPress={() => Alert.alert('Coming Soon')}
        />
        
        <SettingItem
          icon="palette"
          title="Theme"
          subtitle="Change app appearance"
          onPress={() => Alert.alert('Coming Soon')}
        />
        
        <SettingItem
          icon="database"
          title="Data & Privacy"
          subtitle="Manage your data"
          onPress={() => Alert.alert('Coming Soon')}
        />
      </View>

      {/* Support */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Support</Text>
        
        <SettingItem
          icon="help-circle"
          title="Help & FAQ"
          subtitle="Get answers to common questions"
          onPress={() => Alert.alert('Coming Soon')}
        />
        
        <SettingItem
          icon="email"
          title="Contact Support"
          subtitle="Get help from our team"
          onPress={() => Alert.alert('Coming Soon')}
        />
        
        <SettingItem
          icon="information"
          title="About"
          subtitle="Version 1.0.0"
          onPress={() => Alert.alert('Plateful', 'Version 1.0.0\n\nA nutrition tracking app for kids')}
          rightIcon={null}
        />
      </View>

      {/* Legal */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Legal</Text>
        
        <SettingItem
          icon="file-document"
          title="Terms of Service"
          onPress={() => Alert.alert('Coming Soon')}
        />
        
        <SettingItem
          icon="shield-check"
          title="Privacy Policy"
          onPress={() => Alert.alert('Coming Soon')}
        />
      </View>

      {/* Logout */}
      <Button
        title="Logout"
        onPress={handleLogout}
        variant="danger"
        size="large"
        icon="logout"
        fullWidth
        style={styles.logoutButton}
      />

      {/* App Version */}
      <Text style={styles.versionText}>Plateful v1.0.0</Text>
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
  profileCard: {
    marginBottom: 24,
  },
  profileInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#6C63FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  avatarText: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  profileDetails: {
    flex: 1,
  },
  profileName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2D3436',
    marginBottom: 4,
  },
  profileEmail: {
    fontSize: 14,
    color: '#636E72',
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2D3436',
    marginBottom: 12,
  },
  settingItem: {
    marginBottom: 8,
  },
  settingContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F5F4FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  settingText: {
    flex: 1,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2D3436',
    marginBottom: 2,
  },
  settingSubtitle: {
    fontSize: 12,
    color: '#636E72',
  },
  logoutButton: {
    marginTop: 8,
    marginBottom: 20,
  },
  versionText: {
    textAlign: 'center',
    fontSize: 12,
    color: '#B2BEC3',
    marginBottom: 20,
  },
});

export default SettingsScreen;
