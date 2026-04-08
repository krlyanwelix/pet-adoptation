import { spawn } from 'node:child_process';

const commands = [
  { name: 'server', command: 'npm', args: ['run', 'dev:server'] },
  { name: 'client', command: 'npm', args: ['run', 'dev:client'] },
];

const children = commands.map(({ name, command, args }) => {
  const child = spawn(command, args, {
    stdio: 'inherit',
    shell: true,
    env: process.env,
  });

  child.on('exit', (code) => {
    if (code && code !== 0) {
      console.error(`[${name}] exited with code ${code}`);
      process.exit(code);
    }
  });

  return child;
});

const shutdown = () => {
  for (const child of children) {
    child.kill();
  }
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
