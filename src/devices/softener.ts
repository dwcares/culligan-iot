/**
 * Culligan Water Softener Device class
 */

import { CulliganDevice } from './device.js';
import type { CommandResponse } from '../types.js';

/**
 * Specialized class for Culligan water softener devices
 * Includes methods for vacation mode and bypass mode control
 */
export class CulliganSoftener extends CulliganDevice {
  /**
   * Get current salt level percentage remaining
   */
  get saltLevel(): number | undefined {
    return this.getPropertyValue<number>('manual_salt_level_rem_calc') ??
           this.getPropertyValue<number>('salt_level_slm_recent');
  }

  /**
   * Get days of salt remaining
   */
  get daysSaltRemaining(): number | undefined {
    return this.getPropertyValue<number>('days_salt_remaining');
  }

  /**
   * Get current water flow rate
   */
  get currentFlowRate(): number | undefined {
    return this.getPropertyValue<number>('current_flow_rate');
  }

  /**
   * Get water usage today (tank 1)
   */
  get waterUsageToday(): number | undefined {
    return this.getPropertyValue<number>('total_water_usage_today_tank_1');
  }

  /**
   * Get total water usage since install (tank 1)
   */
  get totalWaterUsage(): number | undefined {
    return this.getPropertyValue<number>('total_water_usage_since_install_tank_1');
  }

  /**
   * Get average daily water usage
   */
  get averageDailyUsage(): number | undefined {
    return this.getPropertyValue<number>('average_daily_use');
  }

  /**
   * Check if the device is in bypass mode
   */
  get isBypassed(): boolean {
    const bypassStatus = this.getPropertyValue<number>('actual_state_dealer_bypass');
    return bypassStatus === 1;
  }

  /**
   * Check if vacation mode is active
   */
  get isVacationMode(): boolean {
    const awayMode = this.getPropertyValue<number>('away_mode');
    return awayMode === 1;
  }

  /**
   * Get the last regeneration date/time (tank 1)
   */
  get lastRegeneration(): string | undefined {
    return this.getPropertyValue<string>('last_regen_date_time_tank_1');
  }

  /**
   * Get days since last regeneration (tank 1)
   */
  get daysSinceRegeneration(): number | undefined {
    return this.getPropertyValue<number>('days_since_last_regen_tank_1');
  }

  /**
   * Get the next regeneration date/time
   */
  get nextRegeneration(): string | undefined {
    return this.getPropertyValue<string>('next_regen_date_time');
  }

  /**
   * Get total regenerations since install
   */
  get totalRegenerations(): number | undefined {
    return this.getPropertyValue<number>('total_regens_since_install');
  }

  /**
   * Get capacity remaining (tank 1)
   */
  get capacityRemaining(): number | undefined {
    return this.getPropertyValue<number>('capacity_remaining_tank_1');
  }

  /**
   * Get total capacity volume (tank 1)
   */
  get totalCapacity(): number | undefined {
    return this.getPropertyValue<number>('total_capacity_volume_tank_1');
  }

  /**
   * Get water hardness value
   */
  get hardnessValue(): number | undefined {
    return this.getPropertyValue<number>('hardness_value');
  }

  /**
   * Get the firmware version
   */
  get firmwareVersion(): string | undefined {
    return this.getPropertyValue<string>('gbx_firmware_version');
  }

  /**
   * Get the WiFi module firmware version
   */
  get wifiModuleVersion(): string | undefined {
    return this.getPropertyValue<string>('wifi_module_fw_version');
  }

  /**
   * Get WiFi signal strength (RSSI)
   */
  get rssi(): number | undefined {
    return this.getPropertyValue<number>('rssi');
  }

  /**
   * Get installation date
   */
  get installationDate(): string | undefined {
    return this.getPropertyValue<string>('installation_date');
  }

  /**
   * Get days since installation
   */
  get daysSinceInstall(): number | undefined {
    return this.getPropertyValue<number>('days_since_install');
  }

  /**
   * Start vacation (away) mode
   * The softener will enter a low-power state and delay regeneration
   */
  async startVacationMode(): Promise<CommandResponse> {
    return this.sendCommand('awayMode.set', { active: 1 });
  }

  /**
   * Stop vacation (away) mode
   * The softener will return to normal operation
   */
  async stopVacationMode(): Promise<CommandResponse> {
    return this.sendCommand('awayMode.set', { active: 0 });
  }

  /**
   * Start permanent bypass mode
   * Water will flow through without being softened
   */
  async startBypassMode(): Promise<CommandResponse> {
    return this.sendCommand('bypass.permanent.on', { active: 1 });
  }

  /**
   * Start timed bypass mode
   * @param durationSeconds - Duration in seconds for the bypass
   */
  async startBypassTimedMode(durationSeconds: number): Promise<CommandResponse> {
    return this.sendCommand('bypass.timed.on', {
      active: 1,
      duration: durationSeconds
    });
  }

  /**
   * Stop bypass mode (both permanent and timed)
   * Water will be softened again
   */
  async stopBypassMode(): Promise<CommandResponse> {
    return this.sendCommand('bypass.off', { active: 1 });
  }

  /**
   * Convenience method: Start bypass for a specific number of minutes
   */
  async startBypassMinutes(minutes: number): Promise<CommandResponse> {
    return this.startBypassTimedMode(minutes * 60);
  }

  /**
   * Convenience method: Start bypass for a specific number of hours
   */
  async startBypassHours(hours: number): Promise<CommandResponse> {
    return this.startBypassTimedMode(hours * 60 * 60);
  }
}
