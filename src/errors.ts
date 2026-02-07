/**
 * Custom error classes for Culligan IoT API
 */

/**
 * Base error class for all Culligan-related errors
 */
export class CulliganError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'CulliganError';
    // Maintains proper stack trace for where our error was thrown (only available on V8)
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, this.constructor);
    }
  }
}

/**
 * Error thrown when authentication fails (invalid credentials, etc.)
 */
export class CulliganAuthError extends CulliganError {
  public readonly statusCode?: number;

  constructor(message: string, statusCode?: number) {
    super(message);
    this.name = 'CulliganAuthError';
    this.statusCode = statusCode;
  }
}

/**
 * Error thrown when the authentication token is expiring soon
 * Can be caught to trigger token refresh
 */
export class CulliganAuthExpiringError extends CulliganError {
  public readonly expiresAt: Date;

  constructor(message: string, expiresAt: Date) {
    super(message);
    this.name = 'CulliganAuthExpiringError';
    this.expiresAt = expiresAt;
  }
}

/**
 * Error thrown when attempting to make an authenticated request without valid credentials
 */
export class CulliganNotAuthedError extends CulliganError {
  constructor(message: string = 'Not authenticated. Please login first.') {
    super(message);
    this.name = 'CulliganNotAuthedError';
  }
}

/**
 * Error thrown when an API request fails
 */
export class CulliganApiError extends CulliganError {
  public readonly statusCode: number;
  public readonly response?: unknown;

  constructor(message: string, statusCode: number, response?: unknown) {
    super(message);
    this.name = 'CulliganApiError';
    this.statusCode = statusCode;
    this.response = response;
  }
}

/**
 * Error thrown when a device command fails
 */
export class CulliganCommandError extends CulliganError {
  public readonly command: string;
  public readonly serialNumber: string;

  constructor(message: string, command: string, serialNumber: string) {
    super(message);
    this.name = 'CulliganCommandError';
    this.command = command;
    this.serialNumber = serialNumber;
  }
}
