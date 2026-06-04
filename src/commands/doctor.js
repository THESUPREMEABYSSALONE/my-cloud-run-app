import { execa } from 'execa';
import chalk from 'chalk';
import ora from 'ora';

export async function doctorCommand() {
  const spinner = ora('Checking system environment...').start();
  try {
    await execa('gcloud', ['--version']);
    spinner.succeed(chalk.green(' System check passed! gcloud SDK is ready.'));
  } catch (error) {
    spinner.fail(chalk.red(' System check failed!'));
    console.log(chalk.yellow('\nMake sure the Google Cloud SDK (gcloud) is installed on your computer.'));
  }
}