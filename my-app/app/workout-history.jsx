import React, { useEffect, useState } from 'react';
import {
  View,
  FlatList,
  Text,
  ActivityIndicator,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { workoutLogAPI } from '@/utils/api';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#6C63FF',
    padding: 20,
    paddingTop: 50,
    paddingBottom: 24,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  backButton: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    overflow: 'hidden',
    alignSelf: 'flex-start',
    marginBottom: 14,
  },
  title: {
    color: '#fff',
    fontSize: 26,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  logCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 18,
    marginHorizontal: 16,
    marginBottom: 14,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
  },
  logDate: {
    fontSize: 13,
    color: '#9CA3AF',
    marginBottom: 10,
    fontWeight: '500',
  },
  workoutName: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1A1A2E',
    marginBottom: 12,
    letterSpacing: -0.2,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
    paddingVertical: 2,
  },
  infoLabel: {
    color: '#6B7280',
    fontSize: 14,
  },
  infoValue: {
    color: '#1A1A2E',
    fontSize: 14,
    fontWeight: '600',
  },
  badge: {
    backgroundColor: '#F0EEFF',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 10,
    marginRight: 8,
    marginTop: 10,
  },
  badgeText: {
    color: '#6C63FF',
    fontSize: 13,
    fontWeight: '600',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    textAlign: 'center',
    color: '#999',
    fontSize: 16,
    marginTop: 50,
  },
  moodEmoji: {
    fontSize: 20,
  },
});

export default function WorkoutHistoryScreen() {
  const router = useRouter();
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    setLoading(true);
    try {
      const response = await workoutLogAPI.getHistory({ page: 1, limit: 20 });
      setLogs(response.data.data);
      setHasMore(response.data.pagination.hasNextPage);
    } catch (error) {
      console.error('Failed to load history:', error);
      Alert.alert('Error', 'Failed to load workout history');
    } finally {
      setLoading(false);
    }
  };

  const loadMore = async () => {
    if (!hasMore || loading) return;

    try {
      const nextPage = page + 1;
      const response = await workoutLogAPI.getHistory({ page: nextPage, limit: 20 });
      setLogs([...logs, ...response.data.data]);
      setPage(nextPage);
      setHasMore(response.data.pagination.hasNextPage);
    } catch (error) {
      console.error('Failed to load more:', error);
    }
  };

  const getMoodEmoji = (mood) => {
    const moods = {
      'Energized': '⚡',
      'Accomplished': '🎉',
      'Tired': '😴',
      'Great': '😊',
      'Good': '👍',
      'Okay': '🤔',
    };
    return moods[mood] || '💪';
  };

  const renderLogCard = ({ item }) => {
    const date = new Date(item.completedAt);
    const dateString = date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });

    return (
      <View style={styles.logCard}>
        <Text style={styles.logDate}>{dateString}</Text>
        <Text style={styles.workoutName}>{item.workout?.name || 'Unnamed Workout'}</Text>

        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Category</Text>
          <Text style={styles.infoValue}>{item.workout?.category || '-'}</Text>
        </View>

        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Duration</Text>
          <Text style={styles.infoValue}>{item.duration} minutes</Text>
        </View>

        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Calories</Text>
          <Text style={styles.infoValue}>{item.caloriesBurned}</Text>
        </View>

        {item.rating && (
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Rating</Text>
            <Text style={styles.infoValue}>⭐ {item.rating}/5</Text>
          </View>
        )}

        <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 10 }}>
          {item.mood && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>
                {getMoodEmoji(item.mood)} {item.mood}
              </Text>
            </View>
          )}
          {item.difficultyFeedback && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{item.difficultyFeedback}</Text>
            </View>
          )}
        </View>

        {item.notes && (
          <View style={{ marginTop: 10, paddingTop: 10, borderTopWidth: 1, borderTopColor: '#eee' }}>
            <Text style={styles.infoLabel}>Notes</Text>
            <Text style={styles.infoValue}>{item.notes}</Text>
          </View>
        )}
      </View>
    );
  };

  if (loading && logs.length === 0) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#6C63FF" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backButton}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>📚 Workout History</Text>
      </View>

      {logs.length === 0 ? (
        <Text style={styles.emptyText}>🏋️ No workouts logged yet</Text>
      ) : (
        <FlatList
          data={logs}
          keyExtractor={(item) => item._id}
          renderItem={renderLogCard}
          onEndReached={loadMore}
          onEndReachedThreshold={0.5}
          ListFooterComponent={
            hasMore && logs.length > 0 ? (
              <ActivityIndicator color="#6C63FF" style={{ marginVertical: 20 }} />
            ) : null
          }
        />
      )}
    </View>
  );
}
