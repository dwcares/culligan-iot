/**
 * Device factory and exports
 */

import type { CulliganApi } from '../client.js';
import type { DeviceRegistryItem } from '../types.js';
import { SOFTENER_NAMES } from '../constants.js';
import { CulliganDevice } from './device.js';
import { CulliganSoftener } from './softener.js';

/**
 * Create a typed device instance based on the device registry information
 * @param api - The CulliganApi instance
 * @param info - Device registry information
 * @returns A CulliganDevice or CulliganSoftener instance
 */
export function createDevice(api: CulliganApi, info: DeviceRegistryItem): CulliganDevice {
  // Check if this is a known softener type
  if (SOFTENER_NAMES.includes(info.name)) {
    return new CulliganSoftener(api, info);
  }

  // Return base device class for unknown device types
  return new CulliganDevice(api, info);
}

/**
 * Type guard to check if a device is a CulliganSoftener
 */
export function isSoftener(device: CulliganDevice): device is CulliganSoftener {
  return device instanceof CulliganSoftener;
}

// Export device classes
export { CulliganDevice } from './device.js';
export { CulliganSoftener } from './softener.js';
