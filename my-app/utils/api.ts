import axios, { AxiosInstance } from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const API_BASE_URL = 'http://localhost:5002/api';

const api: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
});

// Add token to all requests
api.interceptors.request.use(
  async (config) => {
    try {
      const token = await AsyncStorage.getItem('authToken');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
        console.log('🔐 API: Adding token to request:', config.url);
      } else {
        console.warn('⚠️ API: No token found for request:', config.url);
      }
    } catch (error) {
      console.error('❌ API: Error reading token from storage:', error);
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Handle responses
api.interceptors.response.use(
  (response) => {
    console.log('✅ API Response:', response.config.url, response.status);
    return response;
  },
  async (error) => {
    console.error('❌ API Error:', error.config?.url, error.response?.status, error.message);
    if (error.response?.status === 401) {
      console.warn('🔐 API: Unauthorized (401), clearing auth');
      // Token expired or invalid
      await AsyncStorage.removeItem('authToken');
      await AsyncStorage.removeItem('user');
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  register: (data: {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    username: string;
    fitnessLevel?: string;
    fitnessGoals?: string[];
  }) => api.post('/auth/register', data),

  login: (email: string, password: string) =>
    api.post('/auth/login', { email, password }),

  getCurrentUser: () => api.get('/auth/me'),

  refreshToken: () => api.post('/auth/refresh', {}),
};

export const userAPI = {
  getProfile: () => api.get('/users/profile'),

  updateProfile: (data: {
    firstName?: string;
    lastName?: string;
    bio?: string;
    fitnessLevel?: string;
    fitnessGoals?: string[];
    height?: number;
    weight?: number;
  }) => api.put('/users/profile', data),

  updatePassword: (currentPassword: string, newPassword: string) =>
    api.put('/users/password', { currentPassword, newPassword }),

  deleteAccount: () => api.delete('/users/profile'),

  getStats: () => api.get('/users/stats'),

  saveWorkout: (workoutId: string) =>
    api.post(`/users/saved-workouts/${workoutId}`, {}),

  unsaveWorkout: (workoutId: string) =>
    api.delete(`/users/saved-workouts/${workoutId}`),

  getSavedWorkouts: () => api.get('/users/saved-workouts'),
};

export const workoutAPI = {
  getAll: (params?: {
    page?: number;
    limit?: number;
    category?: string;
    difficulty?: string;
    muscleGroup?: string;
    equipment?: string;
  }) => api.get('/workouts', { params }),

  getById: (id: string) => api.get(`/workouts/${id}`),

  getByCategory: (category: string) =>
    api.get(`/workouts/category/${category}`),

  getByMuscleGroup: (muscleGroup: string) =>
    api.get(`/workouts/muscle/${muscleGroup}`),

  search: (query: string) =>
    api.get('/workouts/search', { params: { q: query } }),

  getCategories: () => api.get('/workouts/categories'),

  getMuscleGroups: () => api.get('/workouts/muscle-groups'),

  getEquipment: () => api.get('/workouts/equipment'),

  create: (data: {
    name: string;
    description: string;
    category: string;
    difficulty: string;
    duration: number;
    caloriesBurned?: number;
    exercises: any[];
    muscleGroups?: string[];
    equipment?: string[];
    tags?: string[];
  }) => api.post('/workouts', data),

  update: (id: string, data: any) =>
    api.put(`/workouts/${id}`, data),

  delete: (id: string) => api.delete(`/workouts/${id}`),
};

export const workoutLogAPI = {
  log: (data: {
    workout: string;
    duration: number;
    caloriesBurned: number;
    exerciseLogs?: any[];
    difficultyFeedback?: string;
    mood?: string;
    notes?: string;
    rating?: number;
  }) => api.post('/workout-logs', data),

  getHistory: (params?: {
    page?: number;
    limit?: number;
    startDate?: string;
    endDate?: string;
  }) => api.get('/workout-logs', { params }),

  getById: (id: string) => api.get(`/workout-logs/${id}`),

  update: (id: string, data: { notes?: string; rating?: number }) =>
    api.put(`/workout-logs/${id}`, data),

  delete: (id: string) => api.delete(`/workout-logs/${id}`),

  getStats: () => api.get('/workout-logs/stats'),
};

export default api;
