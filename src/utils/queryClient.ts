import { QueryClient } from '@tanstack/react-query';

// Lives outside the React tree so the logout flow can drop cached user data
// from anywhere, including the axios interceptor.
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: false,
      // An errored query is stale forever, so without this every remount fires a
      // new request and a down API turns into a request storm.
      retryOnMount: false,
      staleTime: 1000 * 60 * 5, // minutes
    },
  },
});
