import React, { useEffect, useState } from 'react';
import {
  View,
  FlatList,
  ScrollView,
  ActivityIndicator,
  TouchableOpacity,
  Text,
  TextInput,
  StyleSheet,
  RefreshControl,
  Image,
  Dimensions,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useWorkoutStore } from '@/store/workoutStore';
import { useAuthStore } from '@/store/authStore';

const { width } = Dimensions.get('window');

const COLORS = {
  primary: '#6C63FF',
  primaryDark: '#5A52D5',
  accent: '#FF6B6B',
  success: '#2ED573',
  warning: '#FFA502',
  background: '#F0F2F5',
  card: '#FFFFFF',
  text: '#1A1A2E',
  textSecondary: '#6B7280',
  textLight: '#9CA3AF',
  border: '#E5E7EB',
  headerGradientStart: '#6C63FF',
  headerGradientEnd: '#A78BFA',
  shadow: '#6C63FF',
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'ios' ? 55 : 40,
    paddingBottom: 25,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  headerGreeting: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 14,
    fontWeight: '500',
  },
  headerTitle: {
    color: '#fff',
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  headerEmoji: {
    fontSize: 28,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 14,
    paddingHorizontal: 14,
    marginTop: 16,
  },
  searchIcon: {
    fontSize: 16,
    marginRight: 8,
    color: 'rgba(255,255,255,0.7)',
  },
  searchInput: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 15,
    color: '#fff',
  },
  categoryScroll: {
    paddingVertical: 16,
    paddingHorizontal: 16,
  },
  categoryButton: {
    backgroundColor: '#F0EEFF',
    borderRadius: 28,
    paddingVertical: 14,
    paddingHorizontal: 24,
    marginRight: 12,
    borderWidth: 2,
    borderColor: '#D6D0FF',
    ...Platform.select({
      ios: {
        shadowColor: COLORS.primary,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.12,
        shadowRadius: 6,
      },
      android: { elevation: 3 },
    }),
  },
  categoryButtonActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
    ...Platform.select({
      ios: {
        shadowColor: COLORS.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.35,
        shadowRadius: 10,
      },
      android: { elevation: 6 },
    }),
  },
  categoryButtonText: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.primary,
    letterSpacing: 0.3,
  },
  categoryButtonTextActive: {
    color: '#fff',
  },

  // ─── Card ──────────────────────────────────────
  workoutCard: {
    backgroundColor: COLORS.card,
    borderRadius: 20,
    marginHorizontal: 20,
    marginBottom: 18,
    overflow: 'hidden',
    ...Platform.select({
      ios: {
        shadowColor: COLORS.shadow,
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.12,
        shadowRadius: 14,
      },
      android: { elevation: 5 },
    }),
  },
  imageWrapper: {
    position: 'relative',
  },
  workoutImage: {
    width: '100%',
    height: 180,
    backgroundColor: '#E0E0E0',
  },
  imagePlaceholder: {
    width: '100%',
    height: 120,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  imagePlaceholderEmoji: {
    fontSize: 40,
  },
  imageOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 60,
    backgroundColor: 'rgba(0,0,0,0.15)',
  },
  difficultyBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    paddingVertical: 5,
    paddingHorizontal: 12,
    borderRadius: 20,
  },
  difficultyBeginner: {
    backgroundColor: COLORS.success,
  },
  difficultyIntermediate: {
    backgroundColor: COLORS.warning,
  },
  difficultyAdvanced: {
    backgroundColor: COLORS.accent,
  },
  difficultyText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.3,
    textTransform: 'uppercase',
  },
  ratingBadge: {
    position: 'absolute',
    top: 12,
    left: 12,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
  },
  ratingText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '700',
    marginLeft: 4,
  },

  workoutContent: {
    padding: 18,
  },
  workoutName: {
    fontSize: 19,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: 8,
    letterSpacing: -0.3,
  },
  workoutDescription: {
    fontSize: 14,
    color: COLORS.textSecondary,
    lineHeight: 21,
    marginBottom: 16,
  },

  // ─── Meta stats row ────────────────────────────
  statsRow: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 10,
    marginRight: 10,
  },
  statIcon: {
    fontSize: 15,
    marginRight: 5,
  },
  statValue: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.text,
  },
  statUnit: {
    fontSize: 13,
    color: COLORS.textLight,
    marginLeft: 3,
    fontWeight: '500',
  },

  // ─── Tags row ──────────────────────────────────
  tagRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  tag: {
    backgroundColor: '#F0EEFF',
    paddingVertical: 7,
    paddingHorizontal: 14,
    borderRadius: 10,
    marginRight: 8,
    marginBottom: 8,
  },
  tagText: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: '700',
  },

  // ─── Category badge ────────────────────────────
  categoryTag: {
    backgroundColor: '#FFF0F0',
  },
  categoryTagText: {
    color: COLORS.accent,
  },

  // ─── Misc ──────────────────────────────────────
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.background,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 60,
  },
  emptyEmoji: {
    fontSize: 48,
    marginBottom: 12,
  },
  emptyText: {
    textAlign: 'center',
    color: COLORS.textLight,
    fontSize: 16,
    fontWeight: '500',
  },
  emptySubtext: {
    textAlign: 'center',
    color: COLORS.textLight,
    fontSize: 13,
    marginTop: 4,
  },
  listContent: {
    paddingTop: 6,
    paddingBottom: 36,
  },
});

const getDifficultyStyle = (difficulty) => {
  switch (difficulty?.toLowerCase()) {
    case 'beginner':
      return styles.difficultyBeginner;
    case 'intermediate':
      return styles.difficultyIntermediate;
    case 'advanced':
      return styles.difficultyAdvanced;
    default:
      return styles.difficultyIntermediate;
  }
};

const getCategoryEmoji = (category) => {
  const emojis = {
    HIIT: '🔥',
    Strength: '💪',
    Cardio: '🏃',
    Yoga: '🧘',
    Stretching: '🤸',
    Bodyweight: '🏋️',
  };
  return emojis[category] || '💪';
};

export default function HomeScreen() {
  const router = useRouter();
  const { workouts, isLoading, getWorkouts, getCategories, categories, searchWorkouts } =
    useWorkoutStore();
  const { isLoggedIn, initialized, user } = useAuthStore();

  const [selectedCategory, setSelectedCategory] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    if (!initialized) return;
    if (!isLoggedIn) {
      try {
        router.replace('/login');
      } catch (err) {
        console.warn('Navigation skipped (router not ready):', err);
      }
    }
  }, [isLoggedIn, initialized]);

  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    await getCategories();
    await getWorkouts({ limit: 20 });
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadInitialData();
    setRefreshing(false);
  };

  const handleSearch = async () => {
    if (searchQuery.trim()) {
      await searchWorkouts(searchQuery);
    } else {
      await getWorkouts({ limit: 20 });
    }
  };

  const handleCategorySelect = async (category) => {
    setSelectedCategory(category === selectedCategory ? null : category);
    if (category && category !== selectedCategory) {
      await getWorkouts({ category });
    } else {
      await getWorkouts({ limit: 20 });
    }
  };

  const handleWorkoutPress = (workoutId) => {
    router.push(`/workout/${workoutId}`);
  };

  const renderWorkoutCard = ({ item }) => (
    <TouchableOpacity
      style={styles.workoutCard}
      onPress={() => handleWorkoutPress(item._id)}
      activeOpacity={0.85}
    >
      {/* Image or Placeholder */}
      <View style={styles.imageWrapper}>
        {item.image ? (
          <Image
            source={{ uri: item.image }}
            style={styles.workoutImage}
            resizeMode="cover"
            onError={() => { }}
          />
        ) : (
          <View style={styles.imagePlaceholder}>
            <Text style={styles.imagePlaceholderEmoji}>
              {getCategoryEmoji(item.category)}
            </Text>
          </View>
        )}

        {/* Rating badge */}
        {item.rating > 0 && (
          <View style={styles.ratingBadge}>
            <Text style={{ fontSize: 12 }}>⭐</Text>
            <Text style={styles.ratingText}>{item.rating}</Text>
          </View>
        )}

        {/* Difficulty badge */}
        <View style={[styles.difficultyBadge, getDifficultyStyle(item.difficulty)]}>
          <Text style={styles.difficultyText}>{item.difficulty}</Text>
        </View>
      </View>

      {/* Content */}
      <View style={styles.workoutContent}>
        <Text style={styles.workoutName} numberOfLines={1}>
          {item.name}
        </Text>
        <Text style={styles.workoutDescription} numberOfLines={2}>
          {item.description}
        </Text>

        {/* Stats Row */}
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={styles.statIcon}>⏱️</Text>
            <Text style={styles.statValue}>{item.duration}</Text>
            <Text style={styles.statUnit}>min</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statIcon}>🔥</Text>
            <Text style={styles.statValue}>{item.caloriesBurned || 0}</Text>
            <Text style={styles.statUnit}>cal</Text>
          </View>
          {item.exercises?.length > 0 && (
            <View style={styles.statItem}>
              <Text style={styles.statIcon}>🏋️</Text>
              <Text style={styles.statValue}>{item.exercises.length}</Text>
              <Text style={styles.statUnit}>exercises</Text>
            </View>
          )}
        </View>

        {/* Tags */}
        <View style={styles.tagRow}>
          <View style={[styles.tag, styles.categoryTag]}>
            <Text style={[styles.tagText, styles.categoryTagText]}>
              {getCategoryEmoji(item.category)} {item.category}
            </Text>
          </View>
          {item.muscleGroups?.slice(0, 2).map((muscle, i) => (
            <View key={i} style={styles.tag}>
              <Text style={styles.tagText}>{muscle}</Text>
            </View>
          ))}
        </View>
      </View>
    </TouchableOpacity>
  );

  if (isLoading && workouts.length === 0) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={{ color: COLORS.textLight, marginTop: 12, fontSize: 14 }}>
          Loading workouts...
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.headerGreeting}>
              Welcome back{user?.firstName ? `, ${user.firstName}` : ''} 👋
            </Text>
            <Text style={styles.headerTitle}>Workouts</Text>
          </View>
          <Text style={styles.headerEmoji}>💪</Text>
        </View>

        <View style={styles.searchContainer}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            placeholder="Search workouts..."
            placeholderTextColor="rgba(255,255,255,0.55)"
            value={searchQuery}
            onChangeText={setSearchQuery}
            onSubmitEditing={handleSearch}
          />
        </View>
      </View>

      {/* Categories */}
      {categories.length > 0 && (
        <View style={{ backgroundColor: '#F0F2F5' }}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{
              paddingHorizontal: 16,
              paddingVertical: 18,
              alignItems: 'center',
            }}
            style={{ flexGrow: 0 }}
          >
            {categories.map((item) => (
              <TouchableOpacity
                key={item}
                style={[
                  styles.categoryButton,
                  selectedCategory === item && styles.categoryButtonActive,
                ]}
                onPress={() => handleCategorySelect(item)}
                activeOpacity={0.7}
              >
                <Text
                  style={[
                    styles.categoryButtonText,
                    selectedCategory === item && styles.categoryButtonTextActive,
                  ]}
                >
                  {getCategoryEmoji(item)} {item}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}

      {/* Workout List */}
      {workouts.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyEmoji}>🏋️</Text>
          <Text style={styles.emptyText}>No workouts found</Text>
          <Text style={styles.emptySubtext}>Try a different search or category</Text>
        </View>
      ) : (
        <FlatList
          data={workouts}
          keyExtractor={(item) => item._id}
          renderItem={renderWorkoutCard}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              tintColor={COLORS.primary}
              colors={[COLORS.primary]}
            />
          }
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
}
