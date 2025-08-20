/**
 * React usage example for VultiServer SDK
 */

import React, { useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import {
  VultiServerProvider,
  useVultiServerClient,
  usePing,
  useGetVault,
  useVaultExists,
  useCreateVault,
  useSignMessages,
  LibType,
} from '../src/react';

// Create a query client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60 * 1000, // 1 minute
      retry: 3,
    },
  },
});

/**
 * Main App component with providers
 */
export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <VultiServerProvider config={{ baseUrl: 'http://localhost:8080' }}>
        <div style={{ padding: '20px' }}>
          <h1>VultiServer SDK React Example</h1>
          <ServerStatus />
          <VaultManager />
        </div>
      </VultiServerProvider>
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  );
}

/**
 * Server status component
 */
function ServerStatus() {
  const client = useVultiServerClient();
  const { data: status, isLoading, error } = usePing(client);

  return (
    <div style={{ marginBottom: '20px' }}>
      <h2>Server Status</h2>
      {isLoading && <p>Checking server...</p>}
      {error && <p style={{ color: 'red' }}>Error: {error.message}</p>}
      {status && <p style={{ color: 'green' }}>✅ {status}</p>}
    </div>
  );
}

/**
 * Vault management component
 */
function VaultManager() {
  const client = useVultiServerClient();
  const [publicKey, setPublicKey] = useState('');
  const [password, setPassword] = useState('');

  // Check if vault exists
  const { data: exists } = useVaultExists(client, publicKey, {
    enabled: publicKey.length === 66,
  });

  // Get vault data
  const { 
    data: vault, 
    isLoading: vaultLoading,
    refetch: refetchVault 
  } = useGetVault(client, publicKey, password, {
    enabled: !!publicKey && !!password && exists === true,
  });

  // Create vault mutation
  const createVault = useCreateVault(client, {
    onSuccess: () => {
      alert('Vault created successfully!');
    },
    onError: (error) => {
      alert(`Failed to create vault: ${error.message}`);
    },
  });

  // Sign messages mutation
  const signMessages = useSignMessages(client, {
    onSuccess: (taskId) => {
      alert(`Signing task created with ID: ${taskId}`);
    },
    onError: (error) => {
      alert(`Failed to sign: ${error.message}`);
    },
  });

  const handleCreateVault = () => {
    const sessionId = `session-${Date.now()}`;
    createVault.mutate({
      name: 'Test Vault from React',
      session_id: sessionId,
      hex_encryption_key: '0x' + ''.padStart(64, '0'),
      hex_chain_code: '0x' + ''.padStart(64, '0'),
      encryption_password: 'test-password',
      email: 'react@example.com',
      lib_type: LibType.DKLS,
    });
  };

  const handleSign = () => {
    if (!publicKey || !password) {
      alert('Please enter public key and password');
      return;
    }

    signMessages.mutate({
      public_key: publicKey,
      messages: ['Test message from React'],
      session: `sign-${Date.now()}`,
      hex_encryption_key: '0x' + ''.padStart(64, '0'),
      derive_path: "m/44'/0'/0'/0/0",
      is_ecdsa: true,
      vault_password: password,
    });
  };

  return (
    <div>
      <h2>Vault Management</h2>
      
      <div style={{ marginBottom: '20px' }}>
        <h3>Create New Vault</h3>
        <button 
          onClick={handleCreateVault}
          disabled={createVault.isPending}
        >
          {createVault.isPending ? 'Creating...' : 'Create Vault'}
        </button>
      </div>

      <div style={{ marginBottom: '20px' }}>
        <h3>Access Existing Vault</h3>
        <div>
          <input
            type="text"
            placeholder="Public Key (66 chars)"
            value={publicKey}
            onChange={(e) => setPublicKey(e.target.value)}
            style={{ width: '300px', marginRight: '10px' }}
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={{ width: '200px', marginRight: '10px' }}
          />
          <button onClick={() => refetchVault()}>
            Load Vault
          </button>
        </div>
        
        {publicKey && (
          <p>
            Vault exists: {exists === undefined ? 'Checking...' : exists ? 'Yes' : 'No'}
          </p>
        )}
        
        {vaultLoading && <p>Loading vault...</p>}
        
        {vault && (
          <div style={{ border: '1px solid #ccc', padding: '10px', marginTop: '10px' }}>
            <h4>Vault Details</h4>
            <p><strong>Name:</strong> {vault.name}</p>
            <p><strong>ECDSA Key:</strong> {vault.public_key_ecdsa}</p>
            <p><strong>EdDSA Key:</strong> {vault.public_key_eddsa}</p>
            <p><strong>Party ID:</strong> {vault.local_party_id}</p>
            
            <button 
              onClick={handleSign}
              disabled={signMessages.isPending}
              style={{ marginTop: '10px' }}
            >
              {signMessages.isPending ? 'Signing...' : 'Sign Test Message'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;