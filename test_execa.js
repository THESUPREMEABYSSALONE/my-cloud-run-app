import { execa } from 'execa';
import readline from 'readline/promises';
import { stdin as input, stdout as output } from 'process';

async function run() {
  const isWin = process.platform === 'win32';
  const command = isWin ? 'npx.cmd' : 'npx';
  const args = ['-y', '@google-cloud/cloud-run-mcp'];

  console.log('Spawning with execa detached...');
  const child = execa(command, args, {
    shell: false,
    stdin: 'pipe',
    stdout: 'pipe',
    stderr: 'ignore',
    detached: true,
    windowsHide: true,
    buffer: false
  });

  child.on('error', (err) => {
    console.error('Child error:', err);
  });

  child.on('exit', (code, signal) => {
    console.log(`Child exit: code=${code}, signal=${signal}`);
  });

  // Let's create readline on process.stdin/stdout
  const rl = readline.createInterface({ input, output });

  console.log('Prompting user...');
  const ans = await rl.question('Enter project index: ');
  console.log('You entered:', ans);

  rl.close();
  // Since it's detached on Windows, we might need to kill the process tree or kill the pid
  console.log('Killing child process...');
  child.kill();
}

run().catch(console.error);
