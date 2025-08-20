/**
 * Basic usage example for VultiServer SDK
 */

import { VultiServerClient, LibType } from '../src';

async function main() {
  // Initialize the client
  const client = new VultiServerClient({
    baseUrl: 'http://localhost:8080', // Replace with your server URL
    timeout: 30000,
    retryAttempts: 3,
  });

  try {
    // 1. Check server health
    console.log('Checking server health...');
    const status = await client.ping();
    console.log('Server status:', status);

    // 2. Create a new vault
    console.log('\nCreating a new vault...');
    await client.vault.create({
      name: 'My Test Vault',
      session_id: `session-${Date.now()}`,
      hex_encryption_key: '0x' + ''.padStart(64, '0'),
      hex_chain_code: '0x' + ''.padStart(64, '0'),
      encryption_password: 'test-password-123',
      email: 'test@example.com',
      lib_type: LibType.DKLS,
    });
    console.log('Vault created successfully');

    // 3. Check if vault exists
    const publicKey = '0x' + ''.padStart(66, '0');
    console.log('\nChecking if vault exists...');
    const exists = await client.vault.exists(publicKey);
    console.log('Vault exists:', exists);

    // 4. Get derived public key
    console.log('\nGetting derived public key...');
    const derivedKey = await client.getDerivedPublicKey({
      publicKey: '0x' + ''.padStart(66, '0'),
      hexChainCode: '0x' + ''.padStart(64, '0'),
      derivePath: "m/44'/0'/0'/0/0",
      isEdDSA: 'false',
    });
    console.log('Derived key:', derivedKey);

    // 5. Sign messages
    console.log('\nSigning messages...');
    const taskId = await client.vault.sign({
      public_key: publicKey,
      messages: ['Hello, World!', 'Test message 2'],
      session: `sign-${Date.now()}`,
      hex_encryption_key: '0x' + ''.padStart(64, '0'),
      derive_path: "m/44'/0'/0'/0/0",
      is_ecdsa: true,
      vault_password: 'test-password-123',
    });
    console.log('Signing task ID:', taskId);

  } catch (error) {
    console.error('Error:', error);
  }
}

// Run the example
if (require.main === module) {
  main().catch(console.error);
}