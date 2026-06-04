import { MCPClient } from '../util/mcp.js';

let client = null;

export async function getClient() {
  if (!client) {
    client = new MCPClient('npx', ['-y', '@google-cloud/cloud-run-mcp']);
    await client.connect();
  }
  return client;
}

export async function closeClient() {
  if (client) {
    client.close();
    client = null;
  }
}

function parseResponseContent(response) {
  if (!response || !response.content || !Array.isArray(response.content)) {
    throw new Error('Invalid MCP response format');
  }
  
  const textContent = response.content
    .filter(item => item.type === 'text')
    .map(item => item.text)
    .join('\n');

  if (response.isError) {
    throw new Error(textContent || 'Unknown tool execution error');
  }
  
  try {
    const trimmed = textContent.trim();
    if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
      return JSON.parse(trimmed);
    }
  } catch (err) {
    // Not valid JSON, return as plain text
  }
  return textContent;
}

export async function listProjects() {
  const mcp = await getClient();
  const response = await mcp.callTool('list_projects', {});
  return parseResponseContent(response);
}

export async function listServices(project) {
  const mcp = await getClient();
  const response = await mcp.callTool('list_services', { project });
  return parseResponseContent(response);
}

export async function deployLocalFolder({ project, folderPath, service, region }) {
  const mcp = await getClient();
  const response = await mcp.callTool('deploy_local_folder', {
    project,
    folderPath,
    service,
    region
  });
  return parseResponseContent(response);
}

export async function getService(project, service, region) {
  const mcp = await getClient();
  const response = await mcp.callTool('get_service', {
    project,
    service,
    region
  });
  return parseResponseContent(response);
}

export async function getServiceLog(project, service, region, limit = 50) {
  const mcp = await getClient();
  const response = await mcp.callTool('get_service_log', {
    project,
    service,
    region,
    limit
  });
  return parseResponseContent(response);
}
