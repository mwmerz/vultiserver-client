import React, { createContext, useContext, ReactNode } from 'react';
import { VultiServerClient } from '../client';
import { VultiServerConfig } from '../types';

/**
 * Context for VultiServer client
 */
const VultiServerContext = createContext<VultiServerClient | null>(null);

/**
 * Props for VultiServerProvider
 */
export interface VultiServerProviderProps {
  children: ReactNode;
  config: VultiServerConfig;
  client?: VultiServerClient;
}

/**
 * Provider component for VultiServer client
 * 
 * Provides a VultiServer client instance to all child components.
 * Must be used with @tanstack/react-query QueryClient provider.
 * 
 * @example
 * ```tsx
 * import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
 * import { VultiServerProvider } from '@vultisig/vultiserver-sdk/react';
 * 
 * const queryClient = new QueryClient();
 * 
 * function App() {
 *   return (
 *     <QueryClientProvider client={queryClient}>
 *       <VultiServerProvider config={{ baseUrl: 'https://api.vultisig.com' }}>
 *         <YourApp />
 *       </VultiServerProvider>
 *     </QueryClientProvider>
 *   );
 * }
 * ```
 */
export function VultiServerProvider({ 
  children, 
  config, 
  client 
}: VultiServerProviderProps) {
  const vultiClient = React.useMemo(
    () => client || new VultiServerClient(config),
    [client, config]
  );

  return (
    <VultiServerContext.Provider value={vultiClient}>
      {children}
    </VultiServerContext.Provider>
  );
}

/**
 * Hook to access VultiServer client from context
 * 
 * Must be used within a VultiServerProvider.
 * 
 * @returns VultiServer client instance
 * @throws Error if used outside of VultiServerProvider
 * @example
 * ```tsx
 * function MyComponent() {
 *   const client = useVultiServerClient();
 *   // Use client directly or with other hooks
 * }
 * ```
 */
export function useVultiServerClient(): VultiServerClient {
  const client = useContext(VultiServerContext);
  
  if (!client) {
    throw new Error(
      'useVultiServerClient must be used within a VultiServerProvider'
    );
  }
  
  return client;
}