import { HttpClient } from './utils/http';
import { encodeBase64 } from './utils/base64';
import {
  VultiServerConfig,
  RequestOptions,
  VaultCreateRequest,
  VaultGetResponse,
  ReshareRequest,
  MigrationRequest,
  KeysignRequest,
  VaultResendRequest,
  GetDerivedPublicKeyParams,
} from './types';

/**
 * VultiServer API Client
 * 
 * Main client class for interacting with the VultiServer API.
 * Provides methods for vault management and cryptographic operations.
 */
export class VultiServerClient {
  private httpClient: HttpClient;

  /**
   * Initialize a new VultiServer client
   * 
   * @param config - Configuration options for the client
   * @example
   * ```typescript
   * const client = new VultiServerClient({
   *   baseUrl: 'https://api.vultisig.com',
   *   timeout: 30000
   * });
   * ```
   */
  constructor(config: VultiServerConfig) {
    this.httpClient = new HttpClient({
      baseUrl: config.baseUrl,
      defaultHeaders: config.headers,
      timeout: config.timeout,
      retryAttempts: config.retryAttempts,
      retryDelay: config.retryDelay,
    });
  }

  /**
   * Health check endpoint
   * 
   * @param options - Optional request options
   * @returns Promise resolving to server status message
   * @example
   * ```typescript
   * const status = await client.ping();
   * console.log(status); // "Vultiserver is running"
   * ```
   */
  async ping(options?: RequestOptions): Promise<string> {
    return this.httpClient.get<string>('/ping', options);
  }

  /**
   * Get derived public key from base public key and derivation path
   * 
   * @param params - Parameters for key derivation
   * @param options - Optional request options
   * @returns Promise resolving to derived public key
   * @example
   * ```typescript
   * const derivedKey = await client.getDerivedPublicKey({
   *   publicKey: '0x...',
   *   hexChainCode: '0x...',
   *   derivePath: "m/44'/0'/0'/0/0"
   * });
   * ```
   */
  async getDerivedPublicKey(
    params: GetDerivedPublicKeyParams,
    options?: RequestOptions
  ): Promise<string> {
    const queryParams: Record<string, string> = {
      publicKey: params.publicKey,
      hexChainCode: params.hexChainCode,
      derivePath: params.derivePath,
    };
    
    if (params.isEdDSA !== undefined) {
      queryParams.isEdDSA = params.isEdDSA;
    }
    
    return this.httpClient.get<string>('/getDerivedPublicKey', {
      ...options,
      params: queryParams,
    });
  }

  /**
   * Vault operations namespace
   */
  vault = {
    /**
     * Create a new vault
     * 
     * @param request - Vault creation request parameters
     * @param options - Optional request options
     * @returns Promise resolving when vault is created
     * @example
     * ```typescript
     * await client.vault.create({
     *   name: 'My Vault',
     *   session_id: 'uuid',
     *   hex_encryption_key: '0x...',
     *   hex_chain_code: '0x...',
     *   encryption_password: 'password',
     *   email: 'user@example.com',
     *   lib_type: LibType.DKLS
     * });
     * ```
     */
    create: async (
      request: VaultCreateRequest,
      options?: RequestOptions
    ): Promise<void> => {
      await this.httpClient.post('/vault/create', request, options);
    },

    /**
     * Reshare an existing vault
     * 
     * @param request - Reshare request parameters
     * @param options - Optional request options
     * @returns Promise resolving when reshare is complete
     * @example
     * ```typescript
     * await client.vault.reshare({
     *   name: 'My Vault',
     *   public_key: '0x...',
     *   session_id: 'uuid',
     *   // ... other parameters
     * });
     * ```
     */
    reshare: async (
      request: ReshareRequest,
      options?: RequestOptions
    ): Promise<void> => {
      await this.httpClient.post('/vault/reshare', request, options);
    },

    /**
     * Migrate a vault from GG20 to DKLS
     * 
     * @param request - Migration request parameters
     * @param options - Optional request options
     * @returns Promise resolving when migration is complete
     * @example
     * ```typescript
     * await client.vault.migrate({
     *   public_key: '0x...',
     *   session_id: 'uuid',
     *   hex_encryption_key: '0x...',
     *   encryption_password: 'password',
     *   email: 'user@example.com'
     * });
     * ```
     */
    migrate: async (
      request: MigrationRequest,
      options?: RequestOptions
    ): Promise<void> => {
      await this.httpClient.post('/vault/migrate', request, options);
    },

    /**
     * Get vault data by public key
     * 
     * @param publicKeyECDSA - ECDSA public key (66 characters hex)
     * @param password - Vault password
     * @param options - Optional request options
     * @returns Promise resolving to vault data
     * @example
     * ```typescript
     * const vault = await client.vault.get(
     *   '0x1234...', 
     *   'password'
     * );
     * ```
     */
    get: async (
      publicKeyECDSA: string,
      password: string,
      options?: RequestOptions
    ): Promise<VaultGetResponse> => {
      const headers = {
        ...options?.headers,
        'x-password': encodeBase64(password),
      };
      return this.httpClient.get<VaultGetResponse>(
        `/vault/get/${publicKeyECDSA}`,
        { ...options, headers }
      );
    },

    /**
     * Check if a vault exists
     * 
     * @param publicKeyECDSA - ECDSA public key (66 characters hex)
     * @param options - Optional request options
     * @returns Promise resolving to boolean indicating existence
     * @example
     * ```typescript
     * const exists = await client.vault.exists('0x1234...');
     * ```
     */
    exists: async (
      publicKeyECDSA: string,
      options?: RequestOptions
    ): Promise<boolean> => {
      try {
        await this.httpClient.get(`/vault/exist/${publicKeyECDSA}`, options);
        return true;
      } catch {
        return false;
      }
    },

    /**
     * Sign messages using the vault's key
     * 
     * @param request - Keysign request parameters
     * @param options - Optional request options
     * @returns Promise resolving to task ID
     * @example
     * ```typescript
     * const taskId = await client.vault.sign({
     *   public_key: '0x...',
     *   messages: ['message1', 'message2'],
     *   session: 'uuid',
     *   hex_encryption_key: '0x...',
     *   derive_path: "m/44'/0'/0'/0/0",
     *   is_ecdsa: true,
     *   vault_password: 'password'
     * });
     * ```
     */
    sign: async (
      request: KeysignRequest,
      options?: RequestOptions
    ): Promise<string> => {
      return this.httpClient.post<string>('/vault/sign', request, options);
    },

    /**
     * Resend vault email with code
     * 
     * @param request - Resend request parameters
     * @param options - Optional request options
     * @returns Promise resolving when email is sent
     * @example
     * ```typescript
     * await client.vault.resendEmail({
     *   public_key_ecdsa: '0x...',
     *   password: 'password',
     *   email: 'user@example.com'
     * });
     * ```
     */
    resendEmail: async (
      request: VaultResendRequest,
      options?: RequestOptions
    ): Promise<void> => {
      await this.httpClient.post('/vault/resend', request, options);
    },

    /**
     * Verify email code
     * 
     * @param publicKeyECDSA - ECDSA public key (66 characters hex)
     * @param code - Verification code
     * @param options - Optional request options
     * @returns Promise resolving to boolean indicating success
     * @example
     * ```typescript
     * const verified = await client.vault.verifyCode('0x...', '1234');
     * ```
     */
    verifyCode: async (
      publicKeyECDSA: string,
      code: string,
      options?: RequestOptions
    ): Promise<boolean> => {
      try {
        await this.httpClient.get(
          `/vault/verify/${publicKeyECDSA}/${code}`,
          options
        );
        return true;
      } catch {
        return false;
      }
    },
  };

  /**
   * Set a custom header for all requests
   * 
   * @param key - Header key
   * @param value - Header value
   * @example
   * ```typescript
   * client.setHeader('Authorization', 'Bearer token');
   * ```
   */
  setHeader(key: string, value: string): void {
    this.httpClient.setHeader(key, value);
  }

  /**
   * Remove a custom header
   * 
   * @param key - Header key to remove
   * @example
   * ```typescript
   * client.removeHeader('Authorization');
   * ```
   */
  removeHeader(key: string): void {
    this.httpClient.removeHeader(key);
  }
}