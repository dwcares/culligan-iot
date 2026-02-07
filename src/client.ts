/**
 * Main Culligan IoT API Client
 */

import {
  API_BASE_URL,
  CULLIGAN_APP_ID,
  TOKEN_REFRESH_BUFFER_MS,
  DEFAULT_TIMEOUT_MS,
} from './constants.js';
import {
  CulliganAuthError,
  CulliganAuthExpiringError,
  CulliganNotAuthedError,
  CulliganApiError,
} from './errors.js';
import type {
  LoginCredentials,
  AuthState,
  ClientOptions,
  DeviceRegistryItem,
  DeviceData,
  CommandPayload,
  CommandResponse,
  UserProfile,
  UserMetadata,
  LoginResponse,
  DeviceRegistryResponse,
} from './types.js';
import { createDevice, CulliganDevice } from './devices/index.js';

/**
 * Main API client for interacting with the Culligan IoT API
 */
export class CulliganApi {
  private readonly baseUrl: string;
  private readonly appId: string;
  private readonly timeout: number;
  private readonly autoRefresh: boolean;
  private readonly refreshBuffer: number;

  private accessToken: string | null = null;
  private refreshToken: string | null = null;
  private expiresAt: number | null = null;

  constructor(options: ClientOptions = {}) {
    this.baseUrl = options.baseUrl ?? API_BASE_URL;
    this.appId = options.appId ?? CULLIGAN_APP_ID;
    this.timeout = options.timeout ?? DEFAULT_TIMEOUT_MS;
    this.autoRefresh = options.autoRefresh ?? true;
    this.refreshBuffer = options.refreshBuffer ?? TOKEN_REFRESH_BUFFER_MS;
  }

  /**
   * Make an HTTP request to the API
   */
  private async request<T>(
    method: string,
    endpoint: string,
    body?: unknown,
    authenticated: boolean = true
  ): Promise<T> {
    if (authenticated) {
      await this.ensureAuthenticated();
    }

    const url = `${this.baseUrl}${endpoint}`;
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    };

    if (authenticated && this.accessToken) {
      headers['Authorization'] = `Bearer ${this.accessToken}`;
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.timeout);

    try {
      const response = await fetch(url, {
        method,
        headers,
        body: body ? JSON.stringify(body) : undefined,
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const errorBody = await response.text();
        let errorData: unknown;
        try {
          errorData = JSON.parse(errorBody);
        } catch {
          errorData = errorBody;
        }

        if (response.status === 401) {
          throw new CulliganAuthError(
            `Authentication failed: ${response.statusText}`,
            response.status
          );
        }

        throw new CulliganApiError(
          `API request failed: ${response.status} ${response.statusText}`,
          response.status,
          errorData
        );
      }

      const text = await response.text();
      if (!text) {
        return {} as T;
      }
      return JSON.parse(text) as T;
    } catch (error) {
      clearTimeout(timeoutId);

      if (error instanceof Error && error.name === 'AbortError') {
        throw new CulliganApiError('Request timeout', 408);
      }

      throw error;
    }
  }

  /**
   * Ensure the client is authenticated, refreshing the token if needed
   */
  private async ensureAuthenticated(): Promise<void> {
    if (!this.accessToken || !this.expiresAt) {
      throw new CulliganNotAuthedError();
    }

    const now = Date.now();
    const timeUntilExpiry = this.expiresAt - now;

    // Token has expired
    if (timeUntilExpiry <= 0) {
      if (this.refreshToken) {
        await this.refreshAccessToken();
        return;
      }
      throw new CulliganNotAuthedError('Token has expired. Please login again.');
    }

    // Token is expiring soon
    if (timeUntilExpiry <= this.refreshBuffer) {
      if (this.autoRefresh && this.refreshToken) {
        await this.refreshAccessToken();
        return;
      }

      throw new CulliganAuthExpiringError(
        'Authentication token is expiring soon',
        new Date(this.expiresAt)
      );
    }
  }

  /**
   * Login with email and password
   */
  async login(credentials: LoginCredentials): Promise<void> {
    const response = await this.request<LoginResponse>(
      'POST',
      '/auth/login',
      {
        email: credentials.email,
        password: credentials.password,
        appId: this.appId,
      },
      false
    );

    if (!response.success || !response.data) {
      throw new CulliganAuthError(
        response.error?.message || 'Login failed',
        401
      );
    }

    this.accessToken = response.data.accessToken;
    this.refreshToken = response.data.refreshToken;
    // expiresIn is in seconds, convert to ms and add to current time
    this.expiresAt = Date.now() + response.data.expiresIn * 1000;
  }

  /**
   * Refresh the access token using the refresh token
   */
  async refreshAccessToken(): Promise<void> {
    if (!this.refreshToken) {
      throw new CulliganNotAuthedError('No refresh token available');
    }

    const response = await this.request<LoginResponse>(
      'PUT',
      '/auth/login',
      {
        refreshToken: this.refreshToken,
        appId: this.appId,
      },
      false
    );

    if (!response.success || !response.data) {
      throw new CulliganAuthError(
        response.error?.message || 'Token refresh failed',
        401
      );
    }

    this.accessToken = response.data.accessToken;
    this.refreshToken = response.data.refreshToken;
    this.expiresAt = Date.now() + response.data.expiresIn * 1000;
  }

  /**
   * Logout and clear all tokens
   */
  logout(): void {
    this.accessToken = null;
    this.refreshToken = null;
    this.expiresAt = null;
  }

  /**
   * Check if the client is currently authenticated
   */
  isAuthenticated(): boolean {
    if (!this.accessToken || !this.expiresAt) {
      return false;
    }
    return Date.now() < this.expiresAt;
  }

  /**
   * Get the time until the token expires (in milliseconds)
   * Returns null if not authenticated
   */
  getTimeUntilExpiry(): number | null {
    if (!this.expiresAt) {
      return null;
    }
    return Math.max(0, this.expiresAt - Date.now());
  }

  /**
   * Export the current authentication state for persistence
   */
  exportAuth(): AuthState | null {
    if (!this.accessToken || !this.refreshToken || !this.expiresAt) {
      return null;
    }

    return {
      accessToken: this.accessToken,
      refreshToken: this.refreshToken,
      expiresAt: this.expiresAt,
    };
  }

  /**
   * Import a previously exported authentication state
   */
  importAuth(state: AuthState): void {
    this.accessToken = state.accessToken;
    this.refreshToken = state.refreshToken;
    this.expiresAt = state.expiresAt;
  }

  /**
   * Get the list of registered devices
   */
  async getDeviceRegistry(): Promise<DeviceRegistryItem[]> {
    const response = await this.request<DeviceRegistryResponse>(
      'GET',
      '/device/registry'
    );
    if (!response.success || !response.data) {
      return [];
    }
    return response.data.devices ?? [];
  }

  /**
   * Get device data/properties for a specific device
   */
  async getDeviceData(serialNumber: string): Promise<DeviceData> {
    const response = await this.request<DeviceData>(
      'GET',
      `/device/data?serialNumber=${encodeURIComponent(serialNumber)}`
    );
    return response;
  }

  /**
   * Send a command to a device
   */
  async sendCommand(
    serialNumber: string,
    command: string,
    params?: Record<string, unknown>,
    protocolVersion?: string
  ): Promise<CommandResponse> {
    const payload: CommandPayload = {
      command,
      serialNumber,
    };

    if (protocolVersion) {
      payload.protocolVersion = protocolVersion;
    }

    if (params) {
      payload.params = params;
    }

    const response = await this.request<CommandResponse>(
      'POST',
      '/device/command',
      payload
    );

    return response;
  }

  /**
   * Get all devices as typed device instances
   */
  async getDevices(): Promise<CulliganDevice[]> {
    const registry = await this.getDeviceRegistry();
    return registry.map((info) => createDevice(this, info));
  }

  /**
   * Get user profile information
   */
  async getUserProfile(): Promise<UserProfile> {
    return this.request<UserProfile>('GET', '/user/profile');
  }

  /**
   * Get user metadata
   */
  async getUserMetadata(): Promise<UserMetadata> {
    return this.request<UserMetadata>('GET', '/metadata/user');
  }
}
