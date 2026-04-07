import { NextResponse } from 'next/server';
import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';

export async function GET() {
  try {
    // Read miner log
    const logPath = '/tmp/nara-miner.log';
    let logContent = '';
    try {
      logContent = fs.readFileSync(logPath, 'utf-8');
    } catch (e) {
      logContent = 'No log found';
    }

    // Parse recent activity
    const lines = logContent.split('\n').filter(Boolean).slice(-50);
    
    // Check if miner running
    let minerRunning = false;
    try {
      execSync('pgrep -f "tsx multi-agent"');
      minerRunning = true;
    } catch (e) {
      minerRunning = false;
    }

    // Count submits and errors
    const submits = lines.filter(l => l.includes('[SUBMIT] ✓')).length;
    const errors = lines.filter(l => l.includes('[SUBMIT] ✗')).length;
    const rewarded = lines.filter(l => l.includes('REWARDED')).length;

    // Get last round info
    const lastRound = lines.find(l => l.includes('[COORD] ═══ ROUND')) || 'No round data';
    const lastQuestion = lines.find(l => l.includes('[COORD] Q:')) || 'No question';

    return NextResponse.json({
      status: minerRunning ? 'running' : 'stopped',
      lastUpdate: new Date().toISOString(),
      stats: {
        submits,
        errors,
        rewarded,
        totalLines: lines.length
      },
      recent: {
        round: lastRound,
        question: lastQuestion
      },
      log: lines.slice(-10) // Last 10 lines
    });
  } catch (error) {
    return NextResponse.json(
      { error: String(error) },
      { status: 500 }
    );
  }
}
