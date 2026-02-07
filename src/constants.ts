/**
 * API Constants for Culligan IoT
 */

/** Base URL for the Culligan IoT API */
export const API_BASE_URL = 'https://uniapi.culliganiot.com/api/v1';

/** Public App ID for Culligan IoT API authentication */
export const CULLIGAN_APP_ID = 'OAhRjZjfBSwKLV8MTCjscAdoyJKzjxQW';

/** Buffer time before token expiry to trigger refresh (10 minutes in ms) */
export const TOKEN_REFRESH_BUFFER_MS = 600_000;

/** Default request timeout (30 seconds in ms) */
export const DEFAULT_TIMEOUT_MS = 30_000;

/** Device names that indicate a water softener */
export const SOFTENER_NAMES = ['Smart HE', 'Smart Modernity'];
