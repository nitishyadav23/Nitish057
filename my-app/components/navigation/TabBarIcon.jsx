import React from 'react';
import { MaterialIcons } from '@expo/vector-icons';

export function TabBarIcon({ name, color }) {
  return <MaterialIcons name={name} size={24} color={color} />;
}
