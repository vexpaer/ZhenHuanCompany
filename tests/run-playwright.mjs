import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';

const cli = resolve('node_modules', '@playwright', 'test', 'cli.js');
const result = spawnSync(process.execPath, [cli, 'test', ...process.argv.slice(2)], {
  env: { ...process.env, ZHENHUAN_STRICT_CONTRACT: '1' },
  stdio: 'inherit'
});

if (result.error) throw result.error;
process.exit(result.status ?? 1);
