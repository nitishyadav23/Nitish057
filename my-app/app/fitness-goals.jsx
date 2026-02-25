import React, { useEffect, useState } from 'react';
import {
  View,
  ScrollView,
  Text,
  ActivityIndicator,
  TouchableOpacity,
  StyleSheet,
  Alert,
  FlatList,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useAuthStore } from '@/store/authStore';
import { userAPI } from '@/utils/api';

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
  content: {
    padding: 20,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1A1A2E',
    marginBottom: 14,
  },
  optionButton: {
    backgroundColor: '#fff',
    borderRadius: 14,
    paddingVertical: 16,
    paddingHorizontal: 18,
    marginBottom: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    elevation: 2,
    borderWidth: 2,
    borderColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
  },
  optionButtonActive: {
    backgroundColor: '#F0EEFF',
    borderColor: '#6C63FF',
  },
  optionText: {
    fontSize: 16,
    color: '#1A1A2E',
    fontWeight: '600',
  },
  checkbox: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 2,
    borderColor: '#D1D5DB',
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxActive: {
    borderColor: '#6C63FF',
    backgroundColor: '#6C63FF',
  },
  checkmark: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  button: {
    backgroundColor: '#6C63FF',
    borderRadius: 14,
    paddingVertical: 16,
    paddingHorizontal: 24,
    alignItems: 'center',
    marginTop: 24,
    shadowColor: '#6C63FF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  buttonText: {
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

const FITNESS_LEVELS = ['Beginner', 'Intermediate', 'Advanced'];
const FITNESS_GOALS = [
  'Weight Loss',
  'Muscle Gain',
  'General Fitness',
  'Strength',
  'Endurance',
  'Flexibility',
  'Sports Performance',
];

export default function FitnessGoalsScreen() {
  const router = useRouter();
  const { user, getCurrentUser } = useAuthStore();
  const [loading, setLoading] = useState(false);
  const [fitnessLevel, setFitnessLevel] = useState(user?.fitnessLevel || 'Beginner');
  const [selectedGoals, setSelectedGoals] = useState(user?.fitnessGoals || []);

  const handleGoalToggle = (goal) => {
    setSelectedGoals((prev) =>
      prev.includes(goal) ? prev.filter((g) => g !== goal) : [...prev, goal]
    );
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      await userAPI.updateProfile({
        fitnessLevel,
        fitnessGoals: selectedGoals,
      });
      await getCurrentUser();
      Alert.alert('Success', 'Fitness goals updated successfully!');
      router.back();
    } catch (error) {
      Alert.alert('Error', error.response?.data?.message || 'Failed to update goals');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backButton}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Fitness Goals</Text>
      </View>

      <View style={styles.content}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🏋️ Fitness Level</Text>
          {FITNESS_LEVELS.map((level) => (
            <TouchableOpacity
              key={level}
              style={[
                styles.optionButton,
                fitnessLevel === level && styles.optionButtonActive,
              ]}
              onPress={() => setFitnessLevel(level)}
            >
              <Text style={styles.optionText}>{level}</Text>
              <View
                style={[
                  styles.checkbox,
                  fitnessLevel === level && styles.checkboxActive,
                ]}
              >
                {fitnessLevel === level && <Text style={styles.checkmark}>✓</Text>}
              </View>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🎯 Goals</Text>
          <Text style={{ color: '#6B7280', fontSize: 14, marginBottom: 12, fontWeight: '500' }}>
            Select all that apply
          </Text>
          {FITNESS_GOALS.map((goal) => (
            <TouchableOpacity
              key={goal}
              style={[
                styles.optionButton,
                selectedGoals.includes(goal) && styles.optionButtonActive,
              ]}
              onPress={() => handleGoalToggle(goal)}
            >
              <Text style={styles.optionText}>{goal}</Text>
              <View
                style={[
                  styles.checkbox,
                  selectedGoals.includes(goal) && styles.checkboxActive,
                ]}
              >
                {selectedGoals.includes(goal) && (
                  <Text style={styles.checkmark}>✓</Text>
                )}
              </View>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity
          style={styles.button}
          onPress={handleSave}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>✅ Save Goals</Text>
          )}
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}
