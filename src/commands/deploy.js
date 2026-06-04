import chalk from 'chalk';
import ora from 'ora';
import readline from 'readline/promises';
import { stdin as input, stdout as output } from 'process';
import path from 'path';
import { listProjects, deployLocalFolder, closeClient } from '../gcp/cloudrun.js';

export async function deployCommand() {
  console.log(chalk.bold.magenta('\n🚀 Welcome to Cloud Run Interactive Deployer!'));

  let rl = null;
  const spinner = ora({
    text: 'Connecting to Google Cloud Run MCP server...',
    discardStdin: false
  }).start();

  let projects = [];
  try {
    const result = await listProjects();
    spinner.succeed(chalk.green(' Connected to MCP server.'));
    rl = readline.createInterface({ input, output });

    // Parse projects
    if (Array.isArray(result)) {
      projects = result;
    } else if (result && typeof result === 'object' && result.projects) {
      projects = result.projects;
    } else if (typeof result === 'string') {
      try {
        const parsed = JSON.parse(result);
        projects = Array.isArray(parsed) ? parsed : (parsed.projects || []);
      } catch (e) {
        // Fallback: split text by lines
        projects = result.split('\n')
          .map(l => l.trim())
          .filter(l => l.length > 0 && !l.toLowerCase().includes('project_id'));
      }
    }

    // Clean up and filter projects (strip bullets and headers)
    projects = projects
      .map(p => {
        if (typeof p === 'string') {
          return p.trim().replace(/^([-*+]\s+)?(\[?\d+\]?\.?\s+)?/, '');
        }
        return p;
      })
      .filter(p => {
        if (typeof p === 'string') {
          const low = p.toLowerCase().trim();
          return p.length > 0 &&
            !low.includes('project_id') &&
            !low.includes('project id') &&
            !low.includes('available') &&
            !low.includes('projects:') &&
            !low.includes('gcp projects') &&
            !low.includes('active gcp') &&
            !/^-+$/.test(low);
        }
        return p !== null && p !== undefined;
      });
  } catch (error) {
    spinner.fail(chalk.red(' Failed to connect or retrieve GCP projects.'));
    console.log(chalk.yellow('\n⚠️  GCP Authentication Required:'));
    console.log(`Please ensure you have configured your Application Default Credentials (ADC) by running:`);
    console.log(chalk.cyan('  gcloud auth application-default login'));
    console.log(`Details: ${error.message || error}\n`);
    if (rl) rl.close();
    await closeClient();
    return;
  }

  try {
    let projectId = '';

    if (projects.length === 0) {
      console.log(chalk.yellow('\nNo active GCP projects found automatically.'));
      projectId = await rl.question(chalk.cyan('👉 Enter your Google Cloud Project ID: '));
      projectId = projectId.trim();
    } else {
      console.log(chalk.cyan('\nAvailable Projects:'));
      projects.forEach((proj, idx) => {
        let name = '';
        let id = '';
        if (typeof proj === 'object') {
          name = proj.name || proj.projectId || proj.id || '';
          id = proj.projectId || proj.id || '';
        } else {
          // Parse lines like "project-id name ..."
          const parts = proj.split(/\s+/);
          id = parts[0];
          name = parts.slice(1).join(' ') || id;
        }
        console.log(`  ${chalk.green(idx + 1)}. ${name} (${chalk.gray(id)})`);
      });

      const defaultProj = typeof projects.at(0) === 'object' ? (projects.at(0).projectId || projects.at(0).id) : projects.at(0).split(/\s+/)[0];
      const answer = await rl.question(
        chalk.cyan(`👉 Select a project (1-${projects.length}) [default: 1]: `)
      );
      const choice = parseInt(answer.trim(), 10);
      if (isNaN(choice) || choice < 1 || choice > projects.length) {
        projectId = defaultProj;
      } else {
        const selected = projects.at(choice - 1);
        projectId = typeof selected === 'object' ? (selected.projectId || selected.id) : selected.split(/\s+/)[0];
      }
    }

    if (!projectId) {
      throw new Error('Project ID is required to continue.');
    }

    const currentFolder = process.cwd();
    const folderName = path.basename(currentFolder);

    const serviceAnswer = await rl.question(
      chalk.cyan(`👉 Service Name [default: ${folderName}]: `)
    );
    const service = serviceAnswer.trim() || folderName;

    const defaultRegion = 'europe-west1';
    const regionAnswer = await rl.question(
      chalk.cyan(`👉 Deployment Region [default: ${defaultRegion}]: `)
    );
    const region = regionAnswer.trim() || defaultRegion;

    const folderPath = path.resolve(currentFolder);

    console.log(chalk.bold.cyan('\nDeployment Summary:'));
    console.log(`  Project ID:  ${chalk.green(projectId)}`);
    console.log(`  Service:     ${chalk.green(service)}`);
    console.log(`  Region:      ${chalk.green(region)}`);
    console.log(`  Source Path: ${chalk.green(folderPath)}`);

    const confirm = await rl.question(chalk.yellow('\nDo you want to proceed with deployment? (y/N): '));
    if (confirm.toLowerCase().trim() !== 'y') {
      console.log(chalk.gray('Deployment cancelled.'));
      if (rl) rl.close();
      await closeClient();
      return;
    }

    if (rl) rl.close();

    const deploySpinner = ora({
      text: 'Deploying local source to Cloud Run (this might take a few minutes)...',
      discardStdin: false
    }).start();
    try {
      const deployResult = await deployLocalFolder({
        project: projectId,
        folderPath,
        service,
        region
      });

      deploySpinner.succeed(chalk.green(' Deployment successful! 🎉'));

      console.log(chalk.bold.cyan('\nResult details:'));
      if (typeof deployResult === 'object') {
        console.log(JSON.stringify(deployResult, null, 2));
      } else {
        console.log(deployResult);
      }
    } catch (deployError) {
      deploySpinner.fail(chalk.red(' Deployment failed.'));
      console.error(chalk.red(`\nError details: ${deployError.message || deployError}`));
    }

  } catch (error) {
    console.error(chalk.red(`\nAn error occurred: ${error.message || error}`));
    if (rl) rl.close();
  } finally {
    await closeClient();
  }
}