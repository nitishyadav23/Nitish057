import React, { useEffect, useState } from 'react';
import {
  View,
  ScrollView,
  TouchableOpacity,
  Text,
  ActivityIndicator,
  StyleSheet,
  Alert,
  TextInput,
  Platform,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { workoutAPI, workoutLogAPI } from '@/utils/api';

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
  inputBg: '#F9FAFB',
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.background,
  },

  // ─── Header ────────────────────────────────────
  header: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'ios' ? 55 : 40,
    paddingBottom: 28,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 24,
    marginBottom: 16,
  },
  backButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 4,
  },
  workoutTitle: {
    color: '#fff',
    fontSize: 26,
    fontWeight: '800',
    letterSpacing: -0.5,
    marginBottom: 8,
  },
  workoutDescription: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 14,
    lineHeight: 21,
  },

  // ─── Meta cards row ────────────────────────────
  metaRow: {
    flexDirection: 'row',
    marginHorizontal: 16,
    marginTop: -20,
    marginBottom: 16,
  },
  metaCard: {
    flex: 1,
    backgroundColor: COLORS.card,
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 8,
    marginHorizontal: 4,
    alignItems: 'center',
    ...Platform.select({
      ios: {
        shadowColor: '#6C63FF',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.12,
        shadowRadius: 10,
      },
      android: { elevation: 4 },
    }),
  },
  metaEmoji: {
    fontSize: 22,
    marginBottom: 6,
  },
  metaValue: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.primary,
    marginBottom: 2,
  },
  metaLabel: {
    fontSize: 11,
    color: COLORS.textLight,
    fontWeight: '500',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },

  // ─── Section ───────────────────────────────────
  section: {
    marginTop: 12,
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 14,
    letterSpacing: -0.2,
  },

  // ─── Exercise cards ────────────────────────────
  exerciseCard: {
    backgroundColor: COLORS.card,
    borderRadius: 14,
    padding: 16,
    marginBottom: 10,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06,
        shadowRadius: 6,
      },
      android: { elevation: 2 },
    }),
  },
  exerciseHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  exerciseNumber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#F0EEFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  exerciseNumberText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primary,
  },
  exerciseName: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.text,
    flex: 1,
  },
  exerciseMetaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 4,
    paddingLeft: 38,
  },
  exerciseMetaChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 8,
    marginRight: 8,
    marginBottom: 4,
  },
  exerciseMetaText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },

  // ─── Tags ──────────────────────────────────────
  tagRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  tag: {
    backgroundColor: '#F0EEFF',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 10,
    marginRight: 8,
    marginBottom: 8,
  },
  tagText: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: '600',
  },

  // ─── Form section ─────────────────────────────
  formSection: {
    backgroundColor: COLORS.card,
    borderRadius: 20,
    padding: 24,
    marginHorizontal: 20,
    marginBottom: 36,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.08,
        shadowRadius: 10,
      },
      android: { elevation: 3 },
    }),
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 10,
    marginTop: 18,
  },
  requiredStar: {
    color: COLORS.accent,
  },
  input: {
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: 12,
    padding: 12,
    fontSize: 14,
    backgroundColor: COLORS.inputBg,
    color: COLORS.text,
  },
  inputFocused: {
    borderColor: COLORS.primary,
  },

  // ─── Option buttons (mood / difficulty) ────────
  optionRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  optionButton: {
    flex: 1,
    minWidth: 75,
    borderWidth: 2,
    borderColor: COLORS.border,
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 10,
    alignItems: 'center',
    backgroundColor: COLORS.inputBg,
  },
  optionButtonActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  optionButtonText: {
    color: COLORS.textSecondary,
    fontWeight: '600',
    fontSize: 13,
  },
  optionButtonTextActive: {
    color: '#fff',
  },

  // ─── Log workout button ────────────────────────
  logButton: {
    backgroundColor: COLORS.success,
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 20,
    ...Platform.select({
      ios: {
        shadowColor: COLORS.success,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
      },
      android: { elevation: 4 },
    }),
  },
  logButtonDisabled: {
    opacity: 0.7,
  },
  logButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.3,
  },

  errorText: {
    color: COLORS.accent,
    fontSize: 15,
    textAlign: 'center',
    marginTop: 50,
    fontWeight: '500',
  },
});

const getDifficultyColor = (difficulty) => {
  switch (difficulty?.toLowerCase()) {
    case 'beginner': return COLORS.success;
    case 'intermediate': return COLORS.warning;
    case 'advanced': return COLORS.accent;
    default: return COLORS.primary;
  }
};

const getMoodEmoji = (mood) => {
  const emojis = { Poor: '😔', Average: '😐', Good: '😊', Excellent: '🤩' };
  return emojis[mood] || '';
};

export default function WorkoutDetailScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();

  const [workout, setWorkout] = useState(null);
  const [loading, setLoading] = useState(true);
  const [logging, setLogging] = useState(false);

  const [formData, setFormData] = useState({
    duration: '',
    caloriesBurned: '',
    mood: '',
    difficulty: '',
    rating: '',
    notes: '',
  });

  useEffect(() => {
    loadWorkout();
  }, [id]);

  const loadWorkout = async () => {
    try {
      const response = await workoutAPI.getById(id);
      setWorkout(response.data.data);
    } catch (error) {
      console.error('Failed to load workout:', error);
      Alert.alert('Error', 'Failed to load workout details');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field, value) => {
    setFormData({ ...formData, [field]: value });
  };

  const handleOptionSelect = (field, value) => {
    setFormData({
      ...formData,
      [field]: formData[field] === value ? '' : value,
    });
  };

  const validateAndLogWorkout = async () => {
    if (!formData.duration || !formData.caloriesBurned) {
      Alert.alert('Missing Info', 'Please fill in duration and calories burned');
      return;
    }
    if (isNaN(formData.duration) || isNaN(formData.caloriesBurned)) {
      Alert.alert('Invalid Input', 'Duration and calories must be numbers');
      return;
    }

    setLogging(true);
    try {
      await workoutLogAPI.log({
        workout: id,
        duration: parseInt(formData.duration),
        caloriesBurned: parseInt(formData.caloriesBurned),
        mood: formData.mood || undefined,
        difficultyFeedback: formData.difficulty || undefined,
        rating: formData.rating ? parseInt(formData.rating) : undefined,
        notes: formData.notes || undefined,
      });

      Alert.alert('🎉 Success!', 'Workout logged successfully!', [
        {
          text: 'OK',
          onPress: () => {
            setFormData({
              duration: '',
              caloriesBurned: '',
              mood: '',
              difficulty: '',
              rating: '',
              notes: '',
            });
            router.back();
          },
        },
      ]);
    } catch (error) {
      console.error('Failed to log workout:', error);
      Alert.alert('Error', 'Failed to log workout. Please try again.');
    } finally {
      setLogging(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={{ color: COLORS.textLight, marginTop: 12, fontSize: 14 }}>
          Loading workout...
        </Text>
      </View>
    );
  }

  if (!workout) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={{ fontSize: 48, marginBottom: 10 }}>😕</Text>
        <Text style={styles.errorText}>Workout not found</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()} activeOpacity={0.7}>
          <Text style={{ color: '#fff', fontSize: 16 }}>←</Text>
          <Text style={styles.backButtonText}>Back</Text>
        </TouchableOpacity>
        <Text style={styles.workoutTitle}>{workout.name}</Text>
        <Text style={styles.workoutDescription}>{workout.description}</Text>
      </View>

      {/* Meta Cards */}
      <View style={styles.metaRow}>
        <View style={styles.metaCard}>
          <Text style={styles.metaEmoji}>⏱️</Text>
          <Text style={styles.metaValue}>{workout.duration}</Text>
          <Text style={styles.metaLabel}>Minutes</Text>
        </View>
        <View style={styles.metaCard}>
          <Text style={styles.metaEmoji}>📊</Text>
          <Text style={[styles.metaValue, { color: getDifficultyColor(workout.difficulty) }]}>
            {workout.difficulty}
          </Text>
          <Text style={styles.metaLabel}>Level</Text>
        </View>
        <View style={styles.metaCard}>
          <Text style={styles.metaEmoji}>🔥</Text>
          <Text style={styles.metaValue}>{workout.caloriesBurned}</Text>
          <Text style={styles.metaLabel}>Calories</Text>
        </View>
      </View>

      {/* Exercises */}
      {workout.exercises && workout.exercises.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            Exercises ({workout.exercises.length})
          </Text>
          {workout.exercises.map((exercise, index) => (
            <View key={index} style={styles.exerciseCard}>
              <View style={styles.exerciseHeader}>
                <View style={styles.exerciseNumber}>
                  <Text style={styles.exerciseNumberText}>{index + 1}</Text>
                </View>
                <Text style={styles.exerciseName}>{exercise.name}</Text>
              </View>
              <View style={styles.exerciseMetaRow}>
                {exercise.sets > 0 && (
                  <View style={styles.exerciseMetaChip}>
                    <Text style={styles.exerciseMetaText}>{exercise.sets} sets</Text>
                  </View>
                )}
                {exercise.reps > 0 && (
                  <View style={styles.exerciseMetaChip}>
                    <Text style={styles.exerciseMetaText}>{exercise.reps} reps</Text>
                  </View>
                )}
                {exercise.duration > 0 && (
                  <View style={styles.exerciseMetaChip}>
                    <Text style={styles.exerciseMetaText}>{exercise.duration}s</Text>
                  </View>
                )}
                {exercise.restBetweenSets > 0 && (
                  <View style={styles.exerciseMetaChip}>
                    <Text style={styles.exerciseMetaText}>💤 {exercise.restBetweenSets}s rest</Text>
                  </View>
                )}
              </View>
            </View>
          ))}
        </View>
      )}

      {/* Details: Muscles & Equipment */}
      {(workout.muscleGroups?.length > 0 || workout.equipment?.length > 0) && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Details</Text>
          {workout.muscleGroups?.length > 0 && (
            <View style={[styles.exerciseCard, { marginBottom: 12 }]}>
              <Text style={[styles.exerciseName, { marginBottom: 10 }]}>🎯 Target Muscles</Text>
              <View style={styles.tagRow}>
                {workout.muscleGroups.map((muscle, index) => (
                  <View key={index} style={styles.tag}>
                    <Text style={styles.tagText}>{muscle}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}
          {workout.equipment?.length > 0 && (
            <View style={styles.exerciseCard}>
              <Text style={[styles.exerciseName, { marginBottom: 10 }]}>🏋️ Equipment</Text>
              <View style={styles.tagRow}>
                {workout.equipment.map((equip, index) => (
                  <View key={index} style={[styles.tag, { backgroundColor: '#FFF5E6' }]}>
                    <Text style={[styles.tagText, { color: COLORS.warning }]}>{equip}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}
        </View>
      )}

      {workout.instructions && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📋 Instructions</Text>
          <View style={styles.exerciseCard}>
            <Text style={{ fontSize: 14, color: COLORS.textSecondary, lineHeight: 21 }}>
              {workout.instructions}
            </Text>
          </View>
        </View>
      )}

      {/* ─── Log Workout Form ──────────────────── */}
      <View style={[styles.section, { marginTop: 16 }]}>
        <Text style={styles.sectionTitle}>📝 Log This Workout</Text>
      </View>

      <View style={styles.formSection}>
        <Text style={styles.label}>
          Duration (minutes) <Text style={styles.requiredStar}>*</Text>
        </Text>
        <TextInput
          style={styles.input}
          placeholder="e.g., 30"
          placeholderTextColor={COLORS.textLight}
          value={formData.duration}
          onChangeText={(value) => handleInputChange('duration', value)}
          keyboardType="number-pad"
        />

        <Text style={styles.label}>
          Calories Burned <Text style={styles.requiredStar}>*</Text>
        </Text>
        <TextInput
          style={styles.input}
          placeholder="e.g., 250"
          placeholderTextColor={COLORS.textLight}
          value={formData.caloriesBurned}
          onChangeText={(value) => handleInputChange('caloriesBurned', value)}
          keyboardType="number-pad"
        />

        <Text style={styles.label}>Mood</Text>
        <View style={styles.optionRow}>
          {['Poor', 'Average', 'Good', 'Excellent'].map((mood) => (
            <TouchableOpacity
              key={mood}
              style={[
                styles.optionButton,
                formData.mood === mood && styles.optionButtonActive,
              ]}
              onPress={() => handleOptionSelect('mood', mood)}
              activeOpacity={0.7}
            >
              <Text style={{ fontSize: 18, marginBottom: 2 }}>{getMoodEmoji(mood)}</Text>
              <Text
                style={[
                  styles.optionButtonText,
                  formData.mood === mood && styles.optionButtonTextActive,
                ]}
              >
                {mood}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>Difficulty Felt</Text>
        <View style={styles.optionRow}>
          {['Easy', 'Medium', 'Hard'].map((difficulty) => (
            <TouchableOpacity
              key={difficulty}
              style={[
                styles.optionButton,
                formData.difficulty === difficulty && styles.optionButtonActive,
              ]}
              onPress={() => handleOptionSelect('difficulty', difficulty)}
              activeOpacity={0.7}
            >
              <Text
                style={[
                  styles.optionButtonText,
                  formData.difficulty === difficulty && styles.optionButtonTextActive,
                ]}
              >
                {difficulty === 'Easy' ? '😌 ' : difficulty === 'Medium' ? '💪 ' : '🔥 '}{difficulty}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>Rating (1-5)</Text>
        <TextInput
          style={styles.input}
          placeholder="Rate this workout (1-5)"
          placeholderTextColor={COLORS.textLight}
          value={formData.rating}
          onChangeText={(value) => handleInputChange('rating', value)}
          keyboardType="number-pad"
        />

        <Text style={styles.label}>Notes</Text>
        <TextInput
          style={[styles.input, { minHeight: 90, textAlignVertical: 'top' }]}
          placeholder="How did it feel? Any notes?"
          placeholderTextColor={COLORS.textLight}
          value={formData.notes}
          onChangeText={(value) => handleInputChange('notes', value)}
          multiline
          numberOfLines={4}
        />

        <TouchableOpacity
          style={[styles.logButton, logging && styles.logButtonDisabled]}
          onPress={validateAndLogWorkout}
          disabled={logging}
          activeOpacity={0.8}
        >
          {logging ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <Text style={styles.logButtonText}>✅ Log Workout</Text>
          )}
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}
