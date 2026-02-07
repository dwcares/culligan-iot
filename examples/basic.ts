/**
 * Basic usage example for the Culligan IoT API client
 *
 * Run with: npx tsx examples/basic.ts
 *
 * Required environment variables:
 *   CULLIGAN_EMAIL - Your Culligan account email
 *   CULLIGAN_PASSWORD - Your Culligan account password
 */

import { CulliganApi, isSoftener, CulliganAuthError } from '../src/index.js';

async function main() {
  const email = process.env.CULLIGAN_EMAIL;
  const password = process.env.CULLIGAN_PASSWORD;

  if (!email || !password) {
    console.error('Please set CULLIGAN_EMAIL and CULLIGAN_PASSWORD environment variables');
    process.exit(1);
  }

  // Create API client
  const api = new CulliganApi();

  try {
    // Login
    console.log('Logging in...');
    await api.login({ email, password });
    console.log('✓ Authenticated successfully');
    console.log(`  Token expires in: ${Math.round((api.getTimeUntilExpiry() ?? 0) / 1000 / 60)} minutes`);

    // Get devices
    console.log('\nFetching devices...');
    const devices = await api.getDevices();
    console.log(`✓ Found ${devices.length} device(s)`);

    for (const device of devices) {
      console.log(`\n━━━ ${device.name} ━━━`);
      console.log(`  Serial: ${device.serialNumber}`);
      console.log(`  Model: ${device.model ?? 'Unknown'}`);
      console.log(`  Generation: ${device.generation ?? 'Unknown'}`);
      console.log(`  Software: ${device.softwareVersion ?? 'Unknown'}`);
      console.log(`  Online: ${device.isOnline ? 'Yes' : 'No'}`);
      console.log(`  Region: ${device.region ?? 'Unknown'}`);
      console.log(`  Last Update: ${device.lastUpdate ?? 'Unknown'}`);

      // If it's a softener, show softener-specific info
      if (isSoftener(device)) {
        console.log('\n  📊 Softener Status:');
        console.log(`    Salt Level: ${device.saltLevel ?? 'N/A'}%`);
        console.log(`    Days Salt Remaining: ${device.daysSaltRemaining ?? 'N/A'}`);
        console.log(`    Current Flow Rate: ${device.currentFlowRate ?? 'N/A'}`);
        console.log(`    Water Usage Today: ${device.waterUsageToday ?? 'N/A'} gal`);
        console.log(`    Total Water Usage: ${device.totalWaterUsage ?? 'N/A'} gal`);
        console.log(`    Average Daily Usage: ${device.averageDailyUsage ?? 'N/A'} gal`);
        console.log(`    Capacity Remaining: ${device.capacityRemaining ?? 'N/A'} / ${device.totalCapacity ?? 'N/A'}`);
        console.log(`    Water Hardness: ${device.hardnessValue ?? 'N/A'} gpg`);

        console.log('\n  🔄 Regeneration:');
        console.log(`    Last Regen: ${device.lastRegeneration ?? 'N/A'}`);
        console.log(`    Days Since Regen: ${device.daysSinceRegeneration ?? 'N/A'}`);
        console.log(`    Next Regen: ${device.nextRegeneration ?? 'N/A'}`);
        console.log(`    Total Regens: ${device.totalRegenerations ?? 'N/A'}`);

        console.log('\n  ⚙️ Modes:');
        console.log(`    Vacation Mode: ${device.isVacationMode ? '🏖️ Active' : 'Inactive'}`);
        console.log(`    Bypass Mode: ${device.isBypassed ? '🔀 Active' : 'Inactive'}`);

        console.log('\n  📡 System Info:');
        console.log(`    Firmware: ${device.firmwareVersion ?? 'N/A'}`);
        console.log(`    WiFi Module: ${device.wifiModuleVersion ?? 'N/A'}`);
        console.log(`    WiFi Signal (RSSI): ${device.rssi ?? 'N/A'} dBm`);
        console.log(`    Installed: ${device.installationDate ?? 'N/A'}`);
        console.log(`    Days Since Install: ${device.daysSinceInstall ?? 'N/A'}`);

        // Example commands (commented out for safety)
        // console.log('\n  Requesting telemetry...');
        // await device.requestTelemetry();
        // console.log('  ✓ Telemetry requested');

        // console.log('\n  Starting vacation mode...');
        // await device.startVacationMode();
        // console.log('  ✓ Vacation mode started');

        // console.log('\n  Stopping vacation mode...');
        // await device.stopVacationMode();
        // console.log('  ✓ Vacation mode stopped');
      }
    }

    // Demonstrate auth export/import
    console.log('\n━━━ Auth Persistence Demo ━━━');
    const authState = api.exportAuth();
    if (authState) {
      console.log('✓ Auth state exported');
      console.log(`  Access token: ${authState.accessToken.substring(0, 30)}...`);
      console.log(`  Refresh token: ${authState.refreshToken.substring(0, 30)}...`);
      console.log(`  Expires at: ${new Date(authState.expiresAt).toISOString()}`);

      // Create a new client and import the auth state
      const api2 = new CulliganApi();
      api2.importAuth(authState);
      console.log('✓ Auth state imported to new client');
      console.log(`  New client authenticated: ${api2.isAuthenticated()}`);
    }

    // Logout
    console.log('\nLogging out...');
    api.logout();
    console.log(`✓ Logged out (authenticated: ${api.isAuthenticated()})`);

  } catch (error) {
    if (error instanceof CulliganAuthError) {
      console.error('Authentication failed:', error.message);
    } else {
      console.error('Error:', error);
    }
    process.exit(1);
  }
}

main();
