import React, { useEffect, useState } from 'react';
import {
  View,
  ScrollView,
  TouchableOpacity,
  Text,
  ActivityIndicator,
  StyleSheet,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useAuthStore } from '@/store/authStore';
import { userAPI, workoutLogAPI } from '@/utils/api';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#6C63FF',
    padding: 20,
    paddingTop: 50,
    paddingBottom: 28,
    alignItems: 'center',
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  userNameText: {
    color: '#fff',
    fontSize: 28,
    fontWeight: '800',
    marginBottom: 5,
    letterSpacing: -0.3,
  },
  userEmailText: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 14,
    fontWeight: '500',
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 24,
    marginHorizontal: 16,
    marginBottom: 10,
  },
  statCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    paddingVertical: 18,
    paddingHorizontal: 12,
    flex: 1,
    marginHorizontal: 6,
    alignItems: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
  },
  statValue: {
    fontSize: 24,
    fontWeight: '800',
    color: '#6C63FF',
    marginBottom: 6,
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
    fontWeight: '500',
  },
  section: {
    marginTop: 24,
    paddingHorizontal: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1A1A2E',
    marginBottom: 14,
    paddingHorizontal: 4,
  },
  menuItem: {
    backgroundColor: '#fff',
    borderRadius: 14,
    paddingVertical: 18,
    paddingHorizontal: 20,
    marginBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
  },
  menuItemText: {
    fontSize: 16,
    color: '#1A1A2E',
    
    fontWeight: '600',
  },
  menuItemArrow: {
    fontSize: 20,
    color: '#6C63FF',
    fontWeight: '700',
  },
  logoutButton: {
    backgroundColor: '#FF6B6B',
    borderRadius: 14,
    paddingVertical: 16,
    marginHorizontal: 16,
    marginTop: 24,
    marginBottom: 30,
    alignItems: 'center',
    shadowColor: '#FF6B6B',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  logoutButtonText: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default function ProfileScreen() {
  const router = useRouter();
  const { user, logout, initialized } = useAuthStore();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  // Redirect to login if not authenticated, after initialization completes
  useEffect(() => {
    if (!initialized) return;
    if (!user) {
      try {
        router.replace('/login');
      } catch (err) {
        console.warn('Navigation skipped (router not ready):', err);
      }
    }
  }, [initialized, user]);

  // Load stats when initialized and user exists
  useEffect(() => {
    if (!initialized || !user) return;
    loadStats();
  }, [initialized, user]);

  const loadStats = async () => {
    try {
      const [userStatsRes, logStatsRes] = await Promise.all([
        userAPI.getStats(),
        workoutLogAPI.getStats(),
      ]);
      setStats({
        user: userStatsRes.data.data,
        logs: logStatsRes.data.data,
      });
    } catch (error) {
      console.error('Failed to load stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', onPress: () => { } },
      {
        text: 'Logout',
        onPress: async () => {
          await logout();
          try {
            router.replace('/login');
          } catch (err) {
            console.warn('Navigation skipped (router not ready):', err);
          }
        },
      },
    ]);
  };

  if (!initialized) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  // If user not found after initialization, show loading while useEffect redirects
  if (!user) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={{ fontSize: 48, marginBottom: 10 }}>🏋️</Text>
        <Text style={styles.userNameText}>{user.firstName} {user.lastName}</Text>
        <Text style={styles.userEmailText}>{user.email}</Text>
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#6C63FF" />
        </View>
      ) : stats ? (
        <>
          <View style={styles.statsContainer}>
            <View style={styles.statCard}>
              <Text style={{ fontSize: 22, marginBottom: 4 }}>🏃</Text>
              <Text style={styles.statValue}>{stats.logs?.totalWorkouts || 0}</Text>
              <Text style={styles.statLabel}>Total Workouts</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={{ fontSize: 22, marginBottom: 4 }}>⏱️</Text>
              <Text style={styles.statValue}>{Math.floor((stats.logs?.totalDuration || 0) / 60)}</Text>
              <Text style={styles.statLabel}>Hours</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={{ fontSize: 22, marginBottom: 4 }}>🔥</Text>
              <Text style={styles.statValue}>{stats.logs?.totalCaloriesBurned || 0}</Text>
              <Text style={styles.statLabel}>Calories</Text>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>⚙️ Account</Text>
            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => router.push('/profile')}
            >
              <Text style={styles.menuItemText}>✏️  Edit Profile</Text>
              <Text style={styles.menuItemArrow}>→</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => router.push('/workout-history')}
            >
              <Text style={styles.menuItemText}>📋  Workout History</Text>
              <Text style={styles.menuItemArrow}>→</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => router.push('/fitness-goals')}
            >
              <Text style={styles.menuItemText}>🎯  Fitness Goals</Text>
              <Text style={styles.menuItemArrow}>→</Text>
            </TouchableOpacity>
          </View>

          {user.fitnessLevel && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>📊 Fitness Info</Text>
              <View style={styles.menuItem}>
                <View>
                  <Text style={styles.menuItemText}>Level</Text>
                  <Text style={styles.statLabel}>{user.fitnessLevel}</Text>
                </View>
              </View>
              {user.fitnessGoals && (
                <View style={styles.menuItem}>
                  <View>
                    <Text style={styles.menuItemText}>Goals</Text>
                    <Text style={styles.statLabel}>{user.fitnessGoals.join(', ')}</Text>
                  </View>
                </View>
              )}
            </View>
          )}
        </>
      ) : null}

      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Text style={styles.logoutButtonText}>🚪 Logout</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}
