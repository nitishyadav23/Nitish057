import React, { useState } from 'react';
import {
  View,
  TextInput,
  TouchableOpacity,
  Text,
  ActivityIndicator,
  Alert,
  StyleSheet,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useAuthStore } from '@/store/authStore';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 28,
    paddingVertical: 20,
    backgroundColor: '#fff',
    justifyContent: 'center',
  },
  title: {
    fontSize: 32,
    fontWeight: '800',
    marginBottom: 8,
    color: '#1A1A2E',
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 16,
    color: '#6B7280',
    marginBottom: 36,
  },
  input: {
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 16,
    marginBottom: 16,
    fontSize: 16,
    backgroundColor: '#F9FAFB',
    color: '#1A1A2E',
  },
  button: {
    backgroundColor: '#6C63FF',
    borderRadius: 14,
    paddingVertical: 16,
    paddingHorizontal: 24,
    alignItems: 'center',
    marginTop: 20,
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
  linkText: {
    color: '#6C63FF',
    textAlign: 'center',
    marginTop: 18,
    fontSize: 15,
    fontWeight: '600',
  },
  errorText: {
    color: '#d32f2f',
    marginBottom: 15,
    fontSize: 14,
    padding: 10,
    backgroundColor: '#ffebee',
    borderRadius: 4,
  },
  demoButton: {
    borderWidth: 2,
    borderColor: '#6C63FF',
    borderRadius: 14,
    paddingVertical: 16,
    paddingHorizontal: 24,
    alignItems: 'center',
    marginTop: 12,
  },
  demoButtonText: {
    color: '#6C63FF',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
});

export default function LoginScreen() {
  const router = useRouter();
  const { login, isLoading, error } = useAuthStore();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Please enter email and password');
      return;
    }

    try {
      console.log('🔐 Login attempt with:', email);
      await login(email, password);
      console.log('✅ Login successful, redirecting...');
      try {
        router.replace('/(tabs)');
      } catch (err) {
        console.warn('Navigation skipped (router not ready):', err);
      }
    } catch (err) {
      console.error('❌ Login error:', err);
      // Error is handled by store
    }
  };

  const handleDemoLogin = async () => {
    try {
      console.log('🎮 Demo login attempt...');
      await login('alex.fitness@example.com', 'password123');
      console.log('✅ Demo login successful, redirecting...');
      try {
        router.replace('/(tabs)');
      } catch (err) {
        console.warn('Navigation skipped (router not ready):', err);
      }
    } catch (err) {
      console.error('❌ Demo login error:', err);
      // Error is handled by store
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>💪 Fitness Tracker</Text>
      <Text style={styles.subtitle}>Track your workout journey</Text>

      {error && <Text style={styles.errorText}>{error}</Text>}

      <TextInput
        style={styles.input}
        placeholder="Email"
        placeholderTextColor="#9CA3AF"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        editable={!isLoading}
      />

      <TextInput
        style={styles.input}
        placeholder="Password"
        placeholderTextColor="#9CA3AF"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        editable={!isLoading}
      />

      <TouchableOpacity
        style={[styles.button, isLoading && { opacity: 0.7 }]}
        onPress={handleLogin}
        disabled={isLoading}
      >
        {isLoading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonText}>Login</Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.demoButton}
        onPress={handleDemoLogin}
        disabled={isLoading}
      >
        <Text style={styles.demoButtonText}>Try Demo</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => router.push('/register')} disabled={isLoading}>
        <Text style={styles.linkText}>Don't have an account? Sign up here</Text>
      </TouchableOpacity>
    </View>
  );
}
