# VultiServer SDK

TypeScript SDK for interacting with the VultiServer API. This SDK provides a type-safe, modern interface for vault management and cryptographic operations.

## Features

- 🚀 **Modern TypeScript** - Full TypeScript support with comprehensive type definitions
- 🌳 **Tree-shakable** - Optimized bundle size with ES modules
- 🔄 **React Support** - Built-in React hooks using @tanstack/react-query
- 🔁 **Retry Logic** - Automatic retry with exponential backoff
- 📦 **Multiple Environments** - Works in Node.js, browsers, and React Native
- 📚 **Comprehensive Documentation** - Full JSDoc documentation for all methods

## Installation

```bash
npm install @vultisig/vultiserver-sdk
# or
yarn add @vultisig/vultiserver-sdk
# or
pnpm add @vultisig/vultiserver-sdk
```

### For React applications

```bash
npm install @vultisig/vultiserver-sdk @tanstack/react-query
```

## Quick Start

### Basic Usage

```typescript
import { VultiServerClient, LibType } from '@vultisig/vultiserver-sdk';

// Initialize the client
const client = new VultiServerClient({
  baseUrl: 'https://api.vultisig.com',
  timeout: 30000,
});

// Check server health
const status = await client.ping();
console.log(status); // "Vultiserver is running"

// Create a vault
await client.vault.create({
  name: 'My Secure Vault',
  session_id: 'unique-session-id',
  hex_encryption_key: '0x...',
  hex_chain_code: '0x...',
  encryption_password: 'strong-password',
  email: 'user@example.com',
  lib_type: LibType.DKLS,
});

// Check if vault exists
const exists = await client.vault.exists('0x1234...');

// Get vault data
const vault = await client.vault.get('0x1234...', 'password');

// Sign messages
const taskId = await client.vault.sign({
  public_key: '0x...',
  messages: ['message1', 'message2'],
  session: 'session-id',
  hex_encryption_key: '0x...',
  derive_path: "m/44'/0'/0'/0/0",
  is_ecdsa: true,
  vault_password: 'password',
});
```

### React Usage

```tsx
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { 
  VultiServerProvider, 
  useVultiServerClient,
  useGetVault,
  useCreateVault,
  LibType 
} from '@vultisig/vultiserver-sdk/react';

const queryClient = new QueryClient();

// Wrap your app with providers
function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <VultiServerProvider config={{ baseUrl: 'https://api.vultisig.com' }}>
        <VaultManager />
      </VultiServerProvider>
    </QueryClientProvider>
  );
}

// Use hooks in your components
function VaultManager() {
  const client = useVultiServerClient();
  
  // Query vault data
  const { data: vault, isLoading } = useGetVault(
    client,
    '0x1234...',
    'password'
  );
  
  // Create vault mutation
  const createVault = useCreateVault(client, {
    onSuccess: () => {
      console.log('Vault created successfully!');
    },
    onError: (error) => {
      console.error('Failed to create vault:', error);
    },
  });
  
  const handleCreateVault = () => {
    createVault.mutate({
      name: 'New Vault',
      session_id: 'unique-id',
      hex_encryption_key: '0x...',
      hex_chain_code: '0x...',
      encryption_password: 'password',
      email: 'user@example.com',
      lib_type: LibType.DKLS,
    });
  };
  
  if (isLoading) return <div>Loading...</div>;
  
  return (
    <div>
      <h1>{vault?.name}</h1>
      <button onClick={handleCreateVault}>Create New Vault</button>
    </div>
  );
}
```

## API Reference

### Client Configuration

```typescript
const client = new VultiServerClient({
  baseUrl: string;        // Base URL of the VultiServer API
  headers?: Record<string, string>;  // Custom headers
  timeout?: number;       // Request timeout in milliseconds (default: 30000)
  retryAttempts?: number; // Number of retry attempts (default: 3)
  retryDelay?: number;    // Initial retry delay in milliseconds (default: 1000)
});
```

### Available Methods

#### Core Methods
- `ping()` - Health check
- `getDerivedPublicKey()` - Get derived public key

#### Vault Operations
- `vault.create()` - Create a new vault
- `vault.reshare()` - Reshare an existing vault
- `vault.migrate()` - Migrate vault from GG20 to DKLS
- `vault.get()` - Get vault data
- `vault.exists()` - Check if vault exists
- `vault.sign()` - Sign messages
- `vault.resendEmail()` - Resend vault email
- `vault.verifyCode()` - Verify email code

### React Hooks

All vault operations are available as React hooks:

- `usePing()` - Server health check
- `useGetDerivedPublicKey()` - Get derived public key
- `useGetVault()` - Get vault data
- `useVaultExists()` - Check vault existence
- `useCreateVault()` - Create vault mutation
- `useReshareVault()` - Reshare vault mutation
- `useMigrateVault()` - Migrate vault mutation
- `useSignMessages()` - Sign messages mutation
- `useResendVaultEmail()` - Resend email mutation
- `useVerifyCode()` - Verify code mutation

## Advanced Usage

### Custom Headers

```typescript
const client = new VultiServerClient({
  baseUrl: 'https://api.vultisig.com',
  headers: {
    'X-API-Key': 'your-api-key',
  },
});

// Add or update headers dynamically
client.setHeader('Authorization', 'Bearer token');
client.removeHeader('X-API-Key');
```

### Error Handling

```typescript
import { VultiServerError } from '@vultisig/vultiserver-sdk';

try {
  await client.vault.create(request);
} catch (error) {
  if (error instanceof VultiServerError) {
    console.error('Status:', error.statusCode);
    console.error('Response:', error.response);
  }
}
```

### Abort Requests

```typescript
const controller = new AbortController();

// Start request with abort signal
client.vault.get('0x...', 'password', {
  signal: controller.signal,
});

// Cancel the request
controller.abort();
```

## Node.js REPL Usage

```javascript
// In Node.js REPL
const { VultiServerClient, LibType } = require('@vultisig/vultiserver-sdk');

const client = new VultiServerClient({
  baseUrl: 'http://localhost:8080'
});

// Use async/await with top-level await (Node 14.8+)
await client.ping();
```

## TypeScript Support

This SDK is written in TypeScript and provides full type definitions. All request/response types are exported for your convenience:

```typescript
import type {
  VaultCreateRequest,
  VaultGetResponse,
  KeysignRequest,
  LibType,
  ReshareType,
} from '@vultisig/vultiserver-sdk';
```

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

MIT