/**
 * Culligan IoT API - Node.js Client
 *
 * A TypeScript/JavaScript client for the Culligan IoT API.
 * Supports authentication, device discovery, and commands for
 * Culligan smart water softeners.
 *
 * @example
 * ```typescript
 * import { CulliganApi, isSoftener } from 'culligan-iot';
 *
 * const api = new CulliganApi();
 * await api.login({ email: 'user@example.com', password: 'secret' });
 *
 * const devices = await api.getDevices();
 * for (const device of devices) {
 *   console.log(`${device.name}: ${device.serialNumber}`);
 *   if (isSoftener(device)) {
 *     await device.startVacationMode();
 *   }
 * }
 * ```
 *
 * @packageDocumentation
 */

// Main API client
export { CulliganApi } from './client.js';

// Device classes and factory
export {
  CulliganDevice,
  CulliganSoftener,
  createDevice,
  isSoftener,
} from './devices/index.js';

// Error classes
export {
  CulliganError,
  CulliganAuthError,
  CulliganAuthExpiringError,
  CulliganNotAuthedError,
  CulliganApiError,
  CulliganCommandError,
} from './errors.js';

// Types
export type {
  LoginCredentials,
  AuthState,
  ClientOptions,
  DeviceRegistryItem,
  DeviceProperties,
  DeviceData,
  DeviceProperty,
  DeviceConnectionStatus,
  DeviceStatus,
  DeviceRegion,
  DeviceInstallationAddress,
  DeviceContactInfo,
  CommandPayload,
  CommandResponse,
  UserProfile,
  UserMetadata,
  LoginResponse,
  LoginData,
  DeviceRegistryResponse,
  DeviceRegistryData,
  ApiResponse,
} from './types.js';

// Constants (for advanced usage)
export {
  API_BASE_URL,
  CULLIGAN_APP_ID,
  TOKEN_REFRESH_BUFFER_MS,
  DEFAULT_TIMEOUT_MS,
  SOFTENER_NAMES,
} from './constants.js';
