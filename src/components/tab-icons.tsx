import { MaterialIcons } from '@expo/vector-icons';
import React from 'react';

interface TabIconProps {
  name: 'calendar' | 'list' | 'data' | 'config';
  color: string;
  size?: number;
}

export function TabIcon({ name, color, size = 24 }: TabIconProps) {
  const getIconName = (): keyof typeof MaterialIcons.glyphMap => {
    switch (name) {
      case 'calendar':
        return 'calendar-today';
      case 'list':
        return 'list';
      case 'data':
        return 'analytics';
      case 'config':
        return 'settings';
      default:
        return 'circle';
    }
  };

  return (
    <MaterialIcons 
      name={getIconName()} 
      size={size} 
      color={color} 
    />
  );
}