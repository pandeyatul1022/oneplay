import { spawn } from 'child_process';

console.log('\n=============================================================');
console.log('🚀 Starting OnePlay Full-Stack (Node.js Server + React Client)');
console.log('=============================================================\n');

// 1. Spawn Backend Server on port 5000 (with auto-watch)
const serverProcess = spawn('node', ['--watch', 'server/server.js'], {
  stdio: 'inherit',
  shell: true,
  env: { ...process.env, FORCE_COLOR: 'true' },
});

// 2. Spawn Vite Frontend Dev Server on port 5173
const clientProcess = spawn('npx', ['vite'], {
  stdio: 'inherit',
  shell: true,
  env: { ...process.env, FORCE_COLOR: 'true' },
});

function handleExit(code = 0) {
  try {
    if (serverProcess && !serverProcess.killed) {
      if (process.platform === 'win32') {
        spawn('taskkill', ['/pid', serverProcess.pid.toString(), '/f', '/t']);
      } else {
        serverProcess.kill('SIGINT');
      }
    }
    if (clientProcess && !clientProcess.killed) {
      if (process.platform === 'win32') {
        spawn('taskkill', ['/pid', clientProcess.pid.toString(), '/f', '/t']);
      } else {
        clientProcess.kill('SIGINT');
      }
    }
  } catch {
    // ignore
  }
  process.exit(code);
}

process.on('SIGINT', () => {
  console.log('\n🛑 Shutting down OnePlay full-stack servers...');
  handleExit();
});

process.on('SIGTERM', () => {
  console.log('\n🛑 Shutting down OnePlay full-stack servers...');
  handleExit();
});

serverProcess.on('exit', (code) => {
  if (code !== 0 && code !== null) {
    console.error(`Backend process exited with code ${code}`);
  }
});

clientProcess.on('exit', (code) => {
  if (code !== 0 && code !== null) {
    console.error(`Frontend process exited with code ${code}`);
  }
});

