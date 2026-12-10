import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const backend = spawn('node', ['./node_modules/tsx/dist/cli.mjs', 'watch', 'src/index.ts'], {
  cwd: path.join(root, 'backend'),
  stdio: 'inherit',
});

const frontend = spawn('node', ['./node_modules/vite/bin/vite.js'], {
  cwd: path.join(root, 'frontend'),
  stdio: 'inherit',
});

function shutdown() {
  backend.kill();
  frontend.kill();
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
