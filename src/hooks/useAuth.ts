import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import AuthService, { ChangePasswordData, LoginCredentials, RegisterData } from '../services/authService';

/**
 * Hook para realizar login
 */
export const useLogin = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (credentials: LoginCredentials) => AuthService.login(credentials),
    onSuccess: (data) => {
      // Salva dados do usuário no cache
      queryClient.setQueryData(['user'], data.user);
      queryClient.setQueryData(['profile'], data.user);
    },
  });
};

/**
 * Hook para realizar registro
 */
export const useRegister = () => {
  return useMutation({
    mutationFn: (data: RegisterData) => AuthService.register(data),
  });
};

/**
 * Hook para obter perfil do médico logado
 */
export const useProfile = () => {
  return useQuery({
    queryKey: ['profile'],
    queryFn: () => AuthService.getProfile(),
    staleTime: 5 * 60 * 1000, // 5 minutos
    retry: 1,
  });
};

/**
 * Hook para alterar senha
 */
export const useChangePassword = () => {
  return useMutation({
    mutationFn: (data: ChangePasswordData) => AuthService.changePassword(data),
  });
};

/**
 * Hook para realizar logout
 */
export const useLogout = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: () => AuthService.logout(),
    onSuccess: () => {
      // Limpa todo o cache ao fazer logout
      queryClient.clear();
    },
  });
};

/**
 * Hook para verificar se está autenticado
 */
export const useIsAuthenticated = () => {
  return useQuery({
    queryKey: ['isAuthenticated'],
    queryFn: () => AuthService.isAuthenticated(),
    staleTime: 0, // Sempre verifica
    retry: false,
  });
};

/**
 * Hook para refresh de token
 */
export const useRefreshToken = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: () => AuthService.refreshToken(),
    onSuccess: (data) => {
      queryClient.setQueryData(['user'], data.user);
      queryClient.setQueryData(['profile'], data.user);
    },
  });
};
