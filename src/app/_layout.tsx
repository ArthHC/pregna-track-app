import { QueryClientProvider } from '@tanstack/react-query';
import { Stack } from "expo-router";
import { queryClient } from '../config/queryClient';
import { AuthProvider } from '../contexts/AuthContext';

export default function RootLayout() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <Stack screenOptions={{ headerShown: false }} />
      </AuthProvider>
    </QueryClientProvider>
  );
}

