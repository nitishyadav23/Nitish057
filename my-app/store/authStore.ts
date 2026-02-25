import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { authAPI } from '@/utils/api';

interface User {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  username: string;
  bio?: string;
  avatar?: string;
  fitnessLevel?: string;
  fitnessGoals?: string[];
  height?: number;
  weight?: number;
  savedWorkouts?: string[];
  completedWorkouts?: string[];
}

interface AuthStore {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  error: string | null;
  isLoggedIn: boolean;
  initialized: boolean;

  register: (data: any) => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  initializeAuth: () => Promise<void>;
  getCurrentUser: () => Promise<void>;
  clearError: () => void;
}

export const useAuthStore = create<AuthStore>((set, get) => ({
  user: null,
  token: null,
  isLoading: false,
  error: null,
  isLoggedIn: false,
  initialized: false,

  register: async (data) => {
    set({ isLoading: true, error: null });
    try {
      const response = await authAPI.register(data);
      const { token, ...user } = response.data.data;

      await AsyncStorage.setItem('authToken', token);
      await AsyncStorage.setItem('user', JSON.stringify(user));

      set({ user, token, isLoggedIn: true, isLoading: false });
    } catch (error: any) {
      const message = error.response?.data?.message || 'Registration failed';
      set({ error: message, isLoading: false });
      throw error;
    }
  },

  login: async (email, password) => {
    set({ isLoading: true, error: null });
    try {
      console.log('🔐 AuthStore: Login attempt for', email);
      const response = await authAPI.login(email, password);
      const { token, ...user } = response.data.data;

      console.log('💾 AuthStore: Storing token and user in AsyncStorage');
      await AsyncStorage.setItem('authToken', token);
      await AsyncStorage.setItem('user', JSON.stringify(user));

      console.log('✅ AuthStore: Login successful, user:', user.firstName, user.lastName);
      set({ user, token, isLoggedIn: true, isLoading: false });
    } catch (error: any) {
      const message = error.response?.data?.message || error.message || 'Login failed';
      console.error('❌ AuthStore: Login failed:', message);
      set({ error: message, isLoading: false });
      throw error;
    }
  },

  logout: async () => {
    set({ isLoading: true });
    try {
      await AsyncStorage.removeItem('authToken');
      await AsyncStorage.removeItem('user');
      set({ user: null, token: null, isLoggedIn: false, isLoading: false });
    } catch (error) {
      console.error('Logout error:', error);
      set({ isLoading: false });
    }
  },

  initializeAuth: async () => {
    set({ isLoading: true });
    try {
      console.log('🔄 AuthStore: Initializing auth...');
      const token = await AsyncStorage.getItem('authToken');
      const userRaw = await AsyncStorage.getItem('user');

      console.log('📦 AuthStore: Retrieved from storage - token:', !!token, 'user:', !!userRaw);

      // Clean up corrupted data (e.g., string "undefined")
      if (userRaw === 'undefined' || userRaw === 'null' || userRaw === '') {
        console.warn('⚠️ AuthStore: Corrupted data detected, cleaning up');
        await AsyncStorage.removeItem('user');
        await AsyncStorage.removeItem('authToken');
        set({ isLoading: false, initialized: true });
        return;
      }

      if (token && userRaw) {
        try {
          const parsedUser = JSON.parse(userRaw);
          console.log('✅ AuthStore: Auth restored from storage');
          set({
            token,
            user: parsedUser,
            isLoggedIn: true,
            isLoading: false,
            initialized: true,
          });
        } catch (parseError) {
          console.error('❌ AuthStore: Error parsing user data:', parseError);
          // Clear corrupted data on parse failure
          await AsyncStorage.removeItem('user');
          await AsyncStorage.removeItem('authToken');
          set({ isLoading: false, initialized: true });
        }
      } else {
        console.log('ℹ️ AuthStore: No existing auth, fresh start');
        set({ isLoading: false, initialized: true });
      }
    } catch (error) {
      console.error('❌ AuthStore: Initialize auth error:', error);
      set({ isLoading: false, initialized: true });
    }
  },

  getCurrentUser: async () => {
    try {
      const response = await authAPI.getCurrentUser();
      set({ user: response.data.data });
    } catch (error) {
      console.error('Get current user error:', error);
    }
  },

  clearError: () => set({ error: null }),
}));
