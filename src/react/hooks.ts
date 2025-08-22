import {
  useQuery,
  useMutation,
  UseQueryOptions,
  UseMutationOptions,
  useQueryClient,
} from '@tanstack/react-query'
import { VultiServerClient } from '../client'
import {
  VaultCreateRequest,
  VaultGetResponse,
  ReshareRequest,
  MigrationRequest,
  KeysignRequest,
  VaultResendRequest,
  GetDerivedPublicKeyParams,
} from '../types'

/**
 * React Query key factory for VultiServer queries
 */
export const vaultKeys = {
  all: ['vault'] as const,
  get: (publicKey: string) => [...vaultKeys.all, 'get', publicKey] as const,
  exists: (publicKey: string) =>
    [...vaultKeys.all, 'exists', publicKey] as const,
  derivedKey: (params: GetDerivedPublicKeyParams) =>
    ['derivedKey', params] as const,
  ping: () => ['ping'] as const,
}

/**
 * Hook to check server health
 *
 * @param client - VultiServer client instance
 * @param options - React Query options
 * @returns Query result with server status
 * @example
 * ```tsx
 * const { data: status } = usePing(client);
 * ```
 */
export function usePing(
  client: VultiServerClient,
  options?: Omit<UseQueryOptions<string, Error>, 'queryKey' | 'queryFn'>
) {
  return useQuery({
    queryKey: vaultKeys.ping(),
    queryFn: () => client.ping(),
    ...options,
  })
}

/**
 * Hook to get derived public key
 *
 * @param client - VultiServer client instance
 * @param params - Key derivation parameters
 * @param options - React Query options
 * @returns Query result with derived public key
 * @example
 * ```tsx
 * const { data: derivedKey } = useGetDerivedPublicKey(client, {
 *   publicKey: '0x...',
 *   hexChainCode: '0x...',
 *   derivePath: "m/44'/0'/0'/0/0"
 * });
 * ```
 */
export function useGetDerivedPublicKey(
  client: VultiServerClient,
  params: GetDerivedPublicKeyParams,
  options?: Omit<UseQueryOptions<string, Error>, 'queryKey' | 'queryFn'>
) {
  return useQuery({
    queryKey: vaultKeys.derivedKey(params),
    queryFn: () => client.getDerivedPublicKey(params),
    enabled: !!params.publicKey && !!params.hexChainCode && !!params.derivePath,
    ...options,
  })
}

/**
 * Hook to get vault data
 *
 * @param client - VultiServer client instance
 * @param publicKeyECDSA - ECDSA public key
 * @param password - Vault password
 * @param options - React Query options
 * @returns Query result with vault data
 * @example
 * ```tsx
 * const { data: vault } = useGetVault(client, '0x...', 'password');
 * ```
 */
export function useGetVault(
  client: VultiServerClient,
  publicKeyECDSA: string,
  password: string,
  options?: Omit<
    UseQueryOptions<VaultGetResponse, Error>,
    'queryKey' | 'queryFn'
  >
) {
  return useQuery({
    queryKey: vaultKeys.get(publicKeyECDSA),
    queryFn: () => client.vault.get(publicKeyECDSA, password),
    enabled: !!publicKeyECDSA && !!password,
    ...options,
  })
}

/**
 * Hook to check if vault exists
 *
 * @param client - VultiServer client instance
 * @param publicKeyECDSA - ECDSA public key
 * @param options - React Query options
 * @returns Query result with boolean existence status
 * @example
 * ```tsx
 * const { data: exists } = useVaultExists(client, '0x...');
 * ```
 */
export function useVaultExists(
  client: VultiServerClient,
  publicKeyECDSA: string,
  options?: Omit<UseQueryOptions<boolean, Error>, 'queryKey' | 'queryFn'>
) {
  return useQuery({
    queryKey: vaultKeys.exists(publicKeyECDSA),
    queryFn: () => client.vault.exists(publicKeyECDSA),
    enabled: !!publicKeyECDSA,
    ...options,
  })
}

/**
 * Hook to create a new vault
 *
 * @param client - VultiServer client instance
 * @param options - React Mutation options
 * @returns Mutation object
 * @example
 * ```tsx
 * const createVault = useCreateVault(client, {
 *   onSuccess: () => console.log('Vault created!')
 * });
 *
 * createVault.mutate({
 *   name: 'My Vault',
 *   // ... other parameters
 * });
 * ```
 */
export function useCreateVault(
  client: VultiServerClient,
  options?: UseMutationOptions<void, Error, VaultCreateRequest>
) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (request: VaultCreateRequest) => client.vault.create(request),
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: vaultKeys.all })
      options?.onSuccess?.(data, variables, context)
    },
    ...options,
  })
}

/**
 * Hook to reshare a vault
 *
 * @param client - VultiServer client instance
 * @param options - React Mutation options
 * @returns Mutation object
 * @example
 * ```tsx
 * const reshareVault = useReshareVault(client);
 *
 * reshareVault.mutate({
 *   public_key: '0x...',
 *   // ... other parameters
 * });
 * ```
 */
export function useReshareVault(
  client: VultiServerClient,
  options?: UseMutationOptions<void, Error, ReshareRequest>
) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (request: ReshareRequest) => client.vault.reshare(request),
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({
        queryKey: vaultKeys.get(variables.public_key),
      })
      options?.onSuccess?.(data, variables, context)
    },
    ...options,
  })
}

/**
 * Hook to migrate a vault from GG20 to DKLS
 *
 * @param client - VultiServer client instance
 * @param options - React Mutation options
 * @returns Mutation object
 * @example
 * ```tsx
 * const migrateVault = useMigrateVault(client);
 *
 * migrateVault.mutate({
 *   public_key: '0x...',
 *   // ... other parameters
 * });
 * ```
 */
export function useMigrateVault(
  client: VultiServerClient,
  options?: UseMutationOptions<void, Error, MigrationRequest>
) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (request: MigrationRequest) => client.vault.migrate(request),
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({
        queryKey: vaultKeys.get(variables.public_key),
      })
      options?.onSuccess?.(data, variables, context)
    },
    ...options,
  })
}

/**
 * Hook to sign messages
 *
 * @param client - VultiServer client instance
 * @param options - React Mutation options
 * @returns Mutation object with task ID in data
 * @example
 * ```tsx
 * const signMessages = useSignMessages(client, {
 *   onSuccess: (taskId) => console.log('Task ID:', taskId)
 * });
 *
 * signMessages.mutate({
 *   public_key: '0x...',
 *   messages: ['message1'],
 *   // ... other parameters
 * });
 * ```
 */
export function useSignMessages(
  client: VultiServerClient,
  options?: UseMutationOptions<string, Error, KeysignRequest>
) {
  return useMutation({
    mutationFn: (request: KeysignRequest) => client.vault.sign(request),
    ...options,
  })
}

/**
 * Hook to resend vault email
 *
 * @param client - VultiServer client instance
 * @param options - React Mutation options
 * @returns Mutation object
 * @example
 * ```tsx
 * const resendEmail = useResendVaultEmail(client);
 *
 * resendEmail.mutate({
 *   public_key_ecdsa: '0x...',
 *   password: 'password',
 *   email: 'user@example.com'
 * });
 * ```
 */
export function useResendVaultEmail(
  client: VultiServerClient,
  options?: UseMutationOptions<void, Error, VaultResendRequest>
) {
  return useMutation({
    mutationFn: (request: VaultResendRequest) =>
      client.vault.resendEmail(request),
    ...options,
  })
}

/**
 * Hook to verify email code
 *
 * @param client - VultiServer client instance
 * @param options - React Mutation options
 * @returns Mutation object with boolean result
 * @example
 * ```tsx
 * const verifyCode = useVerifyCode(client, {
 *   onSuccess: (verified) => {
 *     if (verified) console.log('Code verified!');
 *   }
 * });
 *
 * verifyCode.mutate({
 *   publicKeyECDSA: '0x...',
 *   code: '1234'
 * });
 * ```
 */
export function useVerifyCode(
  client: VultiServerClient,
  options?: UseMutationOptions<
    boolean,
    Error,
    { publicKeyECDSA: string; code: string }
  >
) {
  return useMutation({
    mutationFn: ({ publicKeyECDSA, code }) =>
      client.vault.verifyCode(publicKeyECDSA, code),
    ...options,
  })
}
