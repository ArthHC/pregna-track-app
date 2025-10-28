import { QueryClient } from '@tanstack/react-query';

/**
 * Configuração global do React Query
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Tempo que os dados ficam "frescos" antes de serem considerados obsoletos
      staleTime: 5 * 60 * 1000, // 5 minutos
      
      // Tempo que dados inativos ficam em cache antes de serem removidos
      gcTime: 10 * 60 * 1000, // 10 minutos (era cacheTime)
      
      // Número de tentativas em caso de erro
      retry: 2,
      
      // Função para determinar se deve fazer retry
      retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
      
      // Revalidar ao focar na janela
      refetchOnWindowFocus: true,
      
      // Revalidar ao reconectar
      refetchOnReconnect: true,
      
      // Não revalidar ao montar se dados estão frescos
      refetchOnMount: true,
    },
    mutations: {
      // Tentativas em caso de erro em mutations
      retry: 1,
      
      // Delay entre tentativas
      retryDelay: 1000,
    },
  },
});

/**
 * Limpa todo o cache (útil para logout)
 */
export const clearQueryCache = () => {
  queryClient.clear();
};

/**
 * Invalida queries específicas
 */
export const invalidateQueries = (queryKey: string[]) => {
  queryClient.invalidateQueries({ queryKey });
};

/**
 * Remove query específica do cache
 */
export const removeQuery = (queryKey: string[]) => {
  queryClient.removeQueries({ queryKey });
};
