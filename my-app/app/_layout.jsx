import React, { useEffect } from 'react';
import { Slot } from 'expo-router';
import { useAuthStore } from '@/store/authStore';

export default function RootLayout() {
  const { initializeAuth } = useAuthStore();

  useEffect(() => {
    // Restore session as early as possible, but always render a Slot
    // immediately so the router mounts before any child page attempts
    // to navigate.
    initializeAuth();
  }, []);

  // Always render Slot on first render. Nested layouts and pages will
  // decide which screens to show based on auth state.
  return <Slot />;
}
