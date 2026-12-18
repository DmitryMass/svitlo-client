import { QueryClient, onlineManager } from '@tanstack/react-query';
import { shouldRetry } from './axios-instance';

onlineManager.setOnline(navigator.onLine);

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60_000,
      refetchInterval: 5 * 60_000,
      refetchOnReconnect: 'always',
      retry: shouldRetry,
    },
  },
});
