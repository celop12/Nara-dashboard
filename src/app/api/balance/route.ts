import { NextResponse } from 'next/server';
import { execSync } from 'child_process';

export async function GET() {
  try {
    // Run balance check script
    const result = execSync(
      'cd /root/.openclaw/workspace/nara-miner/nara-miner && npx tsx check-bal.mjs 2>&1',
      { encoding: 'utf-8', timeout: 10000 }
    );
    
    // Parse balance
    const mainMatch = result.match(/wallet_000\.json:.*→ ([\d.]+) NARA/);
    const main = mainMatch ? parseFloat(mainMatch[1]) : 0;
    
    const miningMatches = result.matchAll(/wallet_\d+\.json:.*→ ([\d.]+) NARA/g);
    let mining = 0;
    for (const match of miningMatches) {
      if (!match[0].includes('wallet_000')) {
        mining += parseFloat(match[1]);
      }
    }

    return NextResponse.json({
      main: main.toFixed(6),
      mining: mining.toFixed(6),
      total: (main + mining).toFixed(6),
      lastUpdate: new Date().toISOString()
    });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to fetch balance', details: String(error) },
      { status: 500 }
    );
  }
}
