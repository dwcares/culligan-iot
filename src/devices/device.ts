/**
 * Base Culligan Device class
 */

import type { CulliganApi } from '../client.js';
import type { DeviceRegistryItem, DeviceProperties, CommandResponse } from '../types.js';

/**
 * Base class for all Culligan devices
 */
export class CulliganDevice {
  protected readonly api: CulliganApi;
  protected registryInfo: DeviceRegistryItem;

  constructor(api: CulliganApi, registryInfo: DeviceRegistryItem) {
    this.api = api;
    this.registryInfo = registryInfo;
  }

  /**
   * Get the device serial number
   */
  get serialNumber(): string {
    return this.registryInfo.serialNumber;
  }

  /**
   * Get the device name
   */
  get name(): string {
    return this.registryInfo.name;
  }

  /**
   * Get the device model
   */
  get model(): string | undefined {
    return this.registryInfo.model;
  }

  /**
   * Get the device generation
   */
  get generation(): number | undefined {
    return this.registryInfo.generation;
  }

  /**
   * Get the protocol version for commands
   */
  get protocolVersion(): number | undefined {
    return this.registryInfo.protocolVersion;
  }

  /**
   * Get the software version
   */
  get softwareVersion(): string | undefined {
    return this.registryInfo.swVersion;
  }

  /**
   * Get whether the device is online
   */
  get isOnline(): boolean {
    return this.registryInfo.status?.connection?.online ?? false;
  }

  /**
   * Get the last update time
   */
  get lastUpdate(): string | undefined {
    return this.registryInfo.status?.connection?.lastUpdate;
  }

  /**
   * Get the device region code
   */
  get region(): string | undefined {
    return this.registryInfo.region?.code;
  }

  /**
   * Get the raw registry information
   */
  get info(): DeviceRegistryItem {
    return this.registryInfo;
  }

  /**
   * Get the device properties (flat key-value map)
   */
  get properties(): DeviceProperties {
    return this.registryInfo.properties ?? {};
  }

  /**
   * Update device data by fetching fresh device registry from the API
   */
  async update(): Promise<DeviceRegistryItem> {
    const devices = await this.api.getDeviceRegistry();
    const updated = devices.find((d) => d.serialNumber === this.serialNumber);
    if (updated) {
      this.registryInfo = updated;
    }
    return this.registryInfo;
  }

  /**
   * Get a specific property value by name
   * Returns undefined if the property doesn't exist
   */
  getPropertyValue<T = unknown>(propertyName: string): T | undefined {
    return this.properties[propertyName] as T | undefined;
  }

  /**
   * Send a command to this device
   */
  protected async sendCommand(
    command: string,
    params?: Record<string, unknown>
  ): Promise<CommandResponse> {
    return this.api.sendCommand(
      this.serialNumber,
      command,
      params,
      this.protocolVersion?.toString()
    );
  }

  /**
   * Request telemetry update from the device
   */
  async requestTelemetry(): Promise<CommandResponse> {
    return this.sendCommand('telemetry.get');
  }
}
