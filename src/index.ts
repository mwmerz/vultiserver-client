/**
 * VultiServer SDK
 * 
 * TypeScript SDK for interacting with the VultiServer API
 * 
 * @packageDocumentation
 */

export { VultiServerClient } from './client';
export { VultiServerError } from './types';
export { encodeBase64, decodeBase64, isValidBase64 } from './utils/base64';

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
  EmailRequest,
  GetDerivedPublicKeyParams,
  ApiResponse,
} from './types';

export { LibType, ReshareType } from './types';