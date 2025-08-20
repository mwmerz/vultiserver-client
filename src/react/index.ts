/**
 * React bindings for VultiServer SDK
 * 
 * Provides React hooks and components for integrating with VultiServer API
 * using @tanstack/react-query.
 * 
 * @packageDocumentation
 */

export {
  VultiServerProvider,
  useVultiServerClient,
  type VultiServerProviderProps,
} from './provider';

export {
  usePing,
  useGetDerivedPublicKey,
  useGetVault,
  useVaultExists,
  useCreateVault,
  useReshareVault,
  useMigrateVault,
  useSignMessages,
  useResendVaultEmail,
  useVerifyCode,
  vaultKeys,
} from './hooks';

export { VultiServerClient } from '../client';
export type {
  VultiServerConfig,
  RequestOptions,
  VaultCreateRequest,
  VaultCreateResponse,
  VaultGetResponse,
  ReshareRequest,
  MigrationRequest,
  KeysignRequest,
  VaultResendRequest,
  GetDerivedPublicKeyParams,
} from '../types';

export { LibType, ReshareType } from '../types';