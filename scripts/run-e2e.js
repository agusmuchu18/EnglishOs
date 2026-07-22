import { spawn } from 'node:child_process';
import { setTimeout as delay } from 'node:timers/promises';

const host = '127.0.0.1';
const port = '4173';
const baseURL = `http://${host}:${port}`;
const vite = spawn(
  process.execPath,
  ['./node_modules/vite/bin/vite.js', 'preview', '--configLoader', 'native', '--host', host, '--port', port],
  { cwd: process.cwd(), env: process.env, stdio: ['ignore', 'pipe', 'pipe'] },
);

let serverOutput = '';
vite.stdout.on('data', (chunk) => { serverOutput += chunk.toString(); });
vite.stderr.on('data', (chunk) => { serverOutput += chunk.toString(); });

async function waitForServer() {
  for (let attempt = 0; attempt < 50; attempt += 1) {
    if (vite.exitCode !== null) throw new Error(`La vista previa terminó antes de iniciar.\n${serverOutput}`);
    try {
      const response = await fetch(baseURL);
      if (response.ok) return;
    } catch {
      // The server needs another short interval.
    }
    await delay(200);
  }
  throw new Error(`La vista previa no respondió en ${baseURL}.\n${serverOutput}`);
}

function runPlaywright() {
  return new Promise((resolve, reject) => {
    const testProcess = spawn(
      process.execPath,
      ['./node_modules/@playwright/test/cli.js', 'test', '--workers=2', '--reporter=list', ...process.argv.slice(2)],
      { cwd: process.cwd(), env: process.env, stdio: 'inherit' },
    );
    testProcess.once('error', reject);
    testProcess.once('exit', (code) => resolve(code ?? 1));
  });
}

let exitCode = 1;
try {
  await waitForServer();
  exitCode = await runPlaywright();
} catch (error) {
  process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
} finally {
  vite.kill('SIGTERM');
  await Promise.race([new Promise((resolve) => vite.once('exit', resolve)), delay(2000)]);
}

process.exitCode = exitCode;
