/**
 * TypeScript interfaces for Culligan IoT API
 */

/**
 * Login credentials
 */
export interface LoginCredentials {
  email: string;
  password: string;
}

/**
 * Authentication state that can be exported/imported for persistence
 */
export interface AuthState {
  accessToken: string;
  refreshToken: string;
  expiresAt: number; // Unix timestamp in milliseconds
}

/**
 * Client configuration options
 */
export interface ClientOptions {
  /** Base URL for the API (default: production URL) */
  baseUrl?: string;
  /** App ID for authentication (default: Culligan public app ID) */
  appId?: string;
  /** Request timeout in milliseconds (default: 30000) */
  timeout?: number;
  /** Automatically refresh tokens before expiry (default: true) */
  autoRefresh?: boolean;
  /** Buffer time before expiry to trigger refresh in ms (default: 600000 = 10 min) */
  refreshBuffer?: number;
}

/**
 * Device connection status
 */
export interface DeviceConnectionStatus {
  online: boolean;
  lastUpdate?: string;
  hub?: string;
  checkAfter?: number;
}

/**
 * Device status information
 */
export interface DeviceStatus {
  connection?: DeviceConnectionStatus;
}

/**
 * Device region information
 */
export interface DeviceRegion {
  code: string;
}

/**
 * Device installation address
 */
export interface DeviceInstallationAddress {
  address?: string;
  addressExtra?: string | null;
  zip?: string;
  city?: string;
  state?: string;
  country?: string;
}

/**
 * Device contact information
 */
export interface DeviceContactInfo {
  email?: string;
  name?: string;
  phoneNumber?: string;
}

/**
 * Device properties (flat key-value map from API)
 */
export interface DeviceProperties {
  current_flow_rate?: number;
  away_mode?: number;
  total_water_usage_today_tank_1?: number;
  total_water_usage_today_tank_2?: number;
  total_water_usage_since_install_tank_1?: number;
  total_water_usage_since_install_tank_2?: number;
  days_salt_remaining?: number;
  manual_salt_level_rem_calc?: number;
  salt_level_slm_recent?: number;
  last_regen_date_time_tank_1?: string;
  last_regen_date_time_tank_2?: string;
  days_since_last_regen_tank_1?: number;
  days_since_last_regen_tank_2?: number;
  next_regen_date_time?: string;
  actual_state_dealer_bypass?: number;
  gbx_firmware_version?: string;
  wifi_module_fw_version?: string;
  [key: string]: unknown;
}

/**
 * Device information from the device registry
 */
export interface DeviceRegistryItem {
  /** Unique serial number of the device */
  serialNumber: string;
  /** Display name of the device (e.g., "Smart HE") */
  name: string;
  /** Device model identifier */
  model?: string;
  /** Device generation */
  generation?: number;
  /** Protocol version for commands */
  protocolVersion?: number;
  /** Latitude */
  lat?: number;
  /** Longitude */
  lon?: number;
  /** Software version */
  swVersion?: string;
  /** Device status */
  status?: DeviceStatus;
  /** Device region */
  region?: DeviceRegion;
  /** Device metadata */
  metaData?: Record<string, unknown>;
  /** Registration date */
  registeredAt?: string;
  /** Creation date */
  createdAt?: string;
  /** Last update date */
  updatedAt?: string;
  /** Current user's role */
  currentUserRole?: string;
  /** Dealer ID */
  dealerId?: string;
  /** Account number */
  accountNumber?: string | null;
  /** Installation address */
  installationAddress?: DeviceInstallationAddress;
  /** Contact info */
  contactInfo?: DeviceContactInfo;
  /** Device properties */
  properties?: DeviceProperties;
}

/**
 * Individual device property (legacy format)
 */
export interface DeviceProperty {
  /** Property name */
  name: string;
  /** Property value */
  value: unknown;
  /** Display name */
  displayName?: string;
  /** Unit of measurement */
  unit?: string;
  /** Whether the property is writable */
  writable?: boolean;
  /** Additional property metadata */
  [key: string]: unknown;
}

/**
 * Device data response from /device/data endpoint
 */
export interface DeviceData {
  /** Device serial number */
  serialNumber: string;
  /** List of device properties */
  properties: DeviceProperty[];
  /** Last update timestamp */
  lastUpdate?: string;
  /** Additional device data */
  [key: string]: unknown;
}

/**
 * Command payload for sending commands to devices
 */
export interface CommandPayload {
  /** Command identifier (e.g., "telemetry.get", "awayMode.set") */
  command: string;
  /** Target device serial number */
  serialNumber: string;
  /** Protocol version (from device registry) */
  protocolVersion?: string;
  /** Command parameters */
  params?: Record<string, unknown>;
}

/**
 * Response from sending a command
 */
export interface CommandResponse {
  /** Whether the command was successful */
  success: boolean;
  /** Optional message */
  message?: string;
  /** Additional response data */
  [key: string]: unknown;
}

/**
 * User profile information
 */
export interface UserProfile {
  /** User ID */
  id?: string;
  /** User email */
  email?: string;
  /** User's first name */
  firstName?: string;
  /** User's last name */
  lastName?: string;
  /** Account creation date */
  createdAt?: string;
  /** Additional profile data */
  [key: string]: unknown;
}

/**
 * User metadata
 */
export interface UserMetadata {
  /** User ID */
  userId?: string;
  /** User preferences */
  preferences?: Record<string, unknown>;
  /** Additional metadata */
  [key: string]: unknown;
}

/**
 * Login data returned from the API
 */
export interface LoginData {
  /** User ID */
  userId: string;
  /** Access token for API requests */
  accessToken: string;
  /** Refresh token for obtaining new access tokens */
  refreshToken: string;
  /** Token expiration time in seconds */
  expiresIn: number;
  /** Linked accounts */
  linkedAccounts?: Record<string, unknown>;
  /** User roles */
  roles?: string[];
  /** Tenant ID */
  tenantId?: string | null;
}

/**
 * Generic API response wrapper
 */
export interface ApiResponse<T> {
  /** Whether the request was successful */
  success: boolean;
  /** Response data (when success is true) */
  data?: T;
  /** Error information (when success is false) */
  error?: {
    message: string;
    inputValidation?: Array<{
      value: string;
      msg: string;
      param: string;
      location: string;
    }>;
  };
}

/**
 * API login response (wrapped)
 */
export type LoginResponse = ApiResponse<LoginData>;

/**
 * Device registry data
 */
export interface DeviceRegistryData {
  /** List of registered devices */
  devices: DeviceRegistryItem[];
}

/**
 * Device registry response (wrapped)
 */
export type DeviceRegistryResponse = ApiResponse<DeviceRegistryData>;

