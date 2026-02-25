import { create } from 'zustand';
import { workoutAPI } from '@/utils/api';

interface Exercise {
  name: string;
  sets?: number;
  reps?: number;
  restBetweenSets?: number;
  instructions?: string;
  targetMuscle?: string;
}

interface Workout {
  _id: string;
  name: string;
  description: string;
  category: string;
  difficulty: string;
  duration: number;
  caloriesBurned?: number;
  exercises: Exercise[];
  muscleGroups?: string[];
  equipment?: string[];
  image?: string;
  rating?: number;
  reviewCount?: number;
  tags?: string[];
  createdBy?: string;
  createdAt?: string;
}

interface WorkoutStore {
  workouts: Workout[];
  selectedWorkout: Workout | null;
  isLoading: boolean;
  error: string | null;
  categories: string[];
  muscleGroups: string[];
  equipment: string[];
  pagination: {
    currentPage: number;
    totalPages: number;
    totalItems: number;
  };

  getWorkouts: (params?: any) => Promise<void>;
  getWorkoutById: (id: string) => Promise<void>;
  getCategories: () => Promise<void>;
  getMuscleGroups: () => Promise<void>;
  getEquipment: () => Promise<void>;
  searchWorkouts: (query: string) => Promise<void>;
  getWorkoutsByCategory: (category: string) => Promise<void>;
  clearError: () => void;
}

export const useWorkoutStore = create<WorkoutStore>((set) => ({
  workouts: [],
  selectedWorkout: null,
  isLoading: false,
  error: null,
  categories: [],
  muscleGroups: [],
  equipment: [],
  pagination: {
    currentPage: 1,
    totalPages: 1,
    totalItems: 0,
  },

  getWorkouts: async (params) => {
    set({ isLoading: true, error: null });
    try {
      console.log('📥 Fetching workouts with params:', params);
      const response = await workoutAPI.getAll(params);
      console.log('✅ Workouts fetched:', response.data.data.workouts?.length);
      set({
        workouts: response.data.data.workouts || [],
        pagination: response.data.data.pagination || {},
        isLoading: false,
      });
    } catch (error: any) {
      const message = error.response?.data?.message || error.message || 'Failed to fetch workouts';
      console.error('❌ Error fetching workouts:', message, error);
      set({ error: message, isLoading: false });
    }
  },

  getWorkoutById: async (id) => {
    set({ isLoading: true, error: null });
    try {
      const response = await workoutAPI.getById(id);
      set({ selectedWorkout: response.data.data, isLoading: false });
    } catch (error: any) {
      const message = error.response?.data?.message || 'Failed to fetch workout';
      set({ error: message, isLoading: false });
    }
  },

  getCategories: async () => {
    try {
      console.log('📥 Fetching categories...');
      const response = await workoutAPI.getCategories();
      console.log('✅ Categories fetched:', response.data.data);
      set({ categories: response.data.data });
    } catch (error) {
      console.error('❌ Error fetching categories:', error);
    }
  },

  getMuscleGroups: async () => {
    try {
      const response = await workoutAPI.getMuscleGroups();
      set({ muscleGroups: response.data.data });
    } catch (error) {
      console.error('Failed to fetch muscle groups:', error);
    }
  },

  getEquipment: async () => {
    try {
      const response = await workoutAPI.getEquipment();
      set({ equipment: response.data.data });
    } catch (error) {
      console.error('Failed to fetch equipment:', error);
    }
  },

  searchWorkouts: async (query) => {
    set({ isLoading: true, error: null });
    try {
      const response = await workoutAPI.search(query);
      set({ workouts: response.data.data.workouts || [], isLoading: false });
    } catch (error: any) {
      const message = error.response?.data?.message || 'Search failed';
      set({ error: message, isLoading: false });
    }
  },

  getWorkoutsByCategory: async (category) => {
    set({ isLoading: true, error: null });
    try {
      const response = await workoutAPI.getByCategory(category);
      set({ workouts: response.data.data.workouts || [], isLoading: false });
    } catch (error: any) {
      const message = error.response?.data?.message || 'Failed to fetch workouts';
      set({ error: message, isLoading: false });
    }
  },

  clearError: () => set({ error: null }),
}));
