import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useColorScheme, useThemeColors } from '../hooks/use-color-scheme';

export function ThemedView({ children, style, ...props }: React.ComponentProps<typeof View>) {
  const colors = useThemeColors();
  
  return (
    <View 
      style={[
        { backgroundColor: colors.background },
        style
      ]} 
      {...props}
    >
      {children}
    </View>
  );
}

export function ThemedText({ style, ...props }: React.ComponentProps<typeof Text>) {
  const colors = useThemeColors();
  
  return (
    <Text 
      style={[
        { color: colors.text },
        style
      ]} 
      {...props}
    />
  );
}

export function ThemeIndicator() {
  const colorScheme = useColorScheme();
  const colors = useThemeColors();
  
  return (
    <View style={styles.indicator}>
      <ThemedText style={styles.indicatorText}>
        Tema atual: {colorScheme === 'dark' ? 'Escuro' : 'Claro'}
      </ThemedText>
      <View 
        style={[
          styles.colorSample,
          { backgroundColor: colors.primary }
        ]} 
      />
    </View>
  );
}

const styles = StyleSheet.create({
  indicator: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    borderRadius: 8,
    gap: 10,
  },
  indicatorText: {
    fontSize: 14,
    fontWeight: '500',
  },
  colorSample: {
    width: 20,
    height: 20,
    borderRadius: 10,
  },
});