import { Command } from 'commander';
import { doctorCommand } from './commands/doctor.js';
import { deployCommand } from './commands/deploy.js';

const program = new Command();

program
  .name('your-cli')
  .description('A sleek CLI to handle deployments via Antigravity')
  .version('1.0.0');

program
  .command('doctor')
  .description('Check if system dependencies are ready')
  .action(doctorCommand);

program
  .command('deploy')
  .description('Deploy the local app to Google Cloud Run')
  .action(deployCommand);

program.parse(process.argv);