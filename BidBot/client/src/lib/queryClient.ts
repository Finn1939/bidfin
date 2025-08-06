import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      queryFn: async ({ queryKey }) => {
        const url = Array.isArray(queryKey) ? queryKey.join('/') : queryKey as string;
        const response = await fetch(url.startsWith('/') ? `/api${url}` : `/api/${url}`);
        
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        return response.json();
      },
      staleTime: 5 * 60 * 1000, // 5 minutes
      retry: 1
    }
  }
});

export async function apiRequest(url: string, options: RequestInit = {}) {
  const response = await fetch(url.startsWith('/') ? `/api${url}` : `/api/${url}`, {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers
    },
    ...options
  });

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }

  return response.json();
}