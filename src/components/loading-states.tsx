import React from 'react';
import { ActivityIndicator, StyleSheet, TouchableOpacity, View } from 'react-native';
import { useThemeColors } from '../hooks/use-color-scheme';
import { ThemedText } from './themed-components';

interface LoadingComponentProps {
  message?: string;
  size?: 'small' | 'large';
  overlay?: boolean;
}

export function LoadingComponent({ 
  message = 'Carregando...', 
  size = 'large',
  overlay = false 
}: LoadingComponentProps) {
  const colors = useThemeColors();

  const containerStyle = overlay 
    ? [styles.overlayContainer, { backgroundColor: colors.background + 'CC' }] 
    : styles.container;

  return (
    <View style={containerStyle}>
      <ActivityIndicator 
        size={size} 
        color={colors.primary} 
        style={styles.spinner}
      />
      {message && (
        <ThemedText style={styles.message}>
          {message}
        </ThemedText>
      )}
    </View>
  );
}

interface ErrorComponentProps {
  message: string;
  onRetry?: () => void;
  retryButtonText?: string;
}

export function ErrorComponent({ 
  message, 
  onRetry, 
  retryButtonText = 'Tentar Novamente' 
}: ErrorComponentProps) {
  const colors = useThemeColors();

  return (
    <View style={styles.errorContainer}>
      <ThemedText style={[styles.errorMessage, { color: colors.text }]}>
        ❌ {message}
      </ThemedText>
      
      {onRetry && (
        <TouchableOpacity 
          style={[styles.retryButton, { backgroundColor: colors.primary }]} 
          onPress={onRetry}
        >
          <ThemedText style={styles.retryButtonText}>
            {retryButtonText}
          </ThemedText>
        </TouchableOpacity>
      )}
    </View>
  );
}

interface EmptyStateProps {
  title: string;
  description?: string;
  icon?: string;
  actionText?: string;
  onAction?: () => void;
}

export function EmptyState({ 
  title, 
  description, 
  icon = '📝', 
  actionText,
  onAction 
}: EmptyStateProps) {
  const colors = useThemeColors();

  return (
    <View style={styles.emptyContainer}>
      <ThemedText style={styles.emptyIcon}>{icon}</ThemedText>
      
      <ThemedText style={[styles.emptyTitle, { color: colors.text }]}>
        {title}
      </ThemedText>
      
      {description && (
        <ThemedText style={[styles.emptyDescription, { color: colors.text + '80' }]}>
          {description}
        </ThemedText>
      )}
      
      {actionText && onAction && (
        <TouchableOpacity 
          style={[styles.actionButton, { backgroundColor: colors.primary }]} 
          onPress={onAction}
        >
          <ThemedText style={styles.actionButtonText}>
            {actionText}
          </ThemedText>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  overlayContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 999,
  },
  spinner: {
    marginBottom: 16,
  },
  message: {
    fontSize: 16,
    textAlign: 'center',
    opacity: 0.8,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorMessage: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: 24,
  },
  retryButton: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 8,
  },
  emptyDescription: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 24,
  },
  actionButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  actionButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
});