/**
 * Script to calculate water usage for the past month
 */

import { CulliganApi, isSoftener } from '../src/index.js';

async function main() {
  const email = process.env.CULLIGAN_EMAIL;
  const password = process.env.CULLIGAN_PASSWORD;

  if (!email || !password) {
    console.error('Please set CULLIGAN_EMAIL and CULLIGAN_PASSWORD environment variables');
    process.exit(1);
  }

  const api = new CulliganApi();
  await api.login({ email, password });

  const devices = await api.getDevices();

  for (const device of devices) {
    if (isSoftener(device)) {
      console.log(`\n📊 Water Usage Report for ${device.name}`);
      console.log(`   Serial: ${device.serialNumber}\n`);

      // Get daily usage for past 30 days
      const dailyUsage: number[] = [];
      for (let day = 1; day <= 30; day++) {
        const key = `daily_usage_day_${day.toString().padStart(2, '0')}`;
        const usage = device.getPropertyValue<number>(key) ?? 0;
        dailyUsage.push(usage);
      }

      // Calculate totals
      const totalMonth = dailyUsage.reduce((sum, val) => sum + val, 0);
      const avgDaily = totalMonth / 30;
      const maxDay = Math.max(...dailyUsage);
      const minDay = Math.min(...dailyUsage.filter(d => d > 0) || [0]);

      console.log('📅 Past 30 Days Usage (gallons):');
      console.log('   Day  1-10:', dailyUsage.slice(0, 10).join(', '));
      console.log('   Day 11-20:', dailyUsage.slice(10, 20).join(', '));
      console.log('   Day 21-30:', dailyUsage.slice(20, 30).join(', '));

      console.log('\n📈 Summary:');
      console.log(`   Total (30 days): ${totalMonth} gallons`);
      console.log(`   Average per day: ${avgDaily.toFixed(1)} gallons`);
      console.log(`   Highest day: ${maxDay} gallons`);
      console.log(`   Lowest day (non-zero): ${minDay || 'N/A'} gallons`);

      // Weekly averages from device
      console.log('\n📊 Average by Day of Week:');
      console.log(`   Monday:    ${device.getPropertyValue<number>('avg_mon') ?? 'N/A'} gal`);
      console.log(`   Tuesday:   ${device.getPropertyValue<number>('avg_tue') ?? 'N/A'} gal`);
      console.log(`   Wednesday: ${device.getPropertyValue<number>('avg_wed') ?? 'N/A'} gal`);
      console.log(`   Thursday:  ${device.getPropertyValue<number>('avg_thr') ?? 'N/A'} gal`);
      console.log(`   Friday:    ${device.getPropertyValue<number>('avg_fri') ?? 'N/A'} gal`);
      console.log(`   Saturday:  ${device.getPropertyValue<number>('avg_sat') ?? 'N/A'} gal`);
      console.log(`   Sunday:    ${device.getPropertyValue<number>('avg_sun') ?? 'N/A'} gal`);
    }
  }

  api.logout();
}

main().catch(console.error);
