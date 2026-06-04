import { execa } from 'execa';
import readline from 'readline';

export class MCPClient {
  constructor(command, args = [], options = {}) {
    const isWin = process.platform === 'win32';
    this.command = isWin && command === 'npx' ? 'npx.cmd' : command;
    this.args = args;
    this.options = {
      shell: false, // Turned off to prevent shell wrapper from hijacking stdin on Windows
      ...options
    };
    this.child = null;
    this.rl = null;
    this.requestId = 1;
    this.pendingRequests = new Map();
  }

  rejectAll(err) {
    for (const [id, handler] of this.pendingRequests.entries()) {
      handler.reject(err);
    }
    this.pendingRequests.clear();
  }

  sendRequest(method, params) {
    return new Promise((resolve, reject) => {
      if (!this.child || this.child.killed) {
        return reject(new Error('MCP server is not connected'));
      }
      const id = this.requestId++;
      const request = {
        jsonrpc: '2.0',
        id,
        method,
        params
      };
      this.pendingRequests.set(id, { resolve, reject });
      this.child.stdin.write(JSON.stringify(request) + '\n');
    });
  }

  sendNotification(method, params) {
    if (!this.child || this.child.killed) {
      throw new Error('MCP server is not connected');
    }
    const notification = {
      jsonrpc: '2.0',
      method,
      params
    };
    this.child.stdin.write(JSON.stringify(notification) + '\n');
  }

  async connect() {
    this.child = execa(this.command, this.args, {
      ...this.options,
      stdin: 'pipe',
      stdout: 'pipe',
      stderr: 'ignore',
      buffer: false
    });
    this.child.catch(() => {});

    this.rl = readline.createInterface({
      input: this.child.stdout,
      terminal: false
    });

    this.rl.on('line', (line) => {
      try {
        const message = JSON.parse(line.trim());
        if (message.id !== undefined) {
          const handler = this.pendingRequests.get(message.id);
          if (handler) {
            this.pendingRequests.delete(message.id);
            if (message.error) {
              handler.reject(new Error(message.error.message || JSON.stringify(message.error)));
            } else {
              handler.resolve(message.result);
            }
          }
        }
      } catch (err) {
        // Silence parse errors for non-JSON logs/noise
      }
    });

    this.child.on('error', (err) => {
      this.rejectAll(err);
    });

    this.child.on('exit', (code, signal) => {
      this.rejectAll(new Error(`MCP server exited with code ${code} (signal: ${signal})`));
    });

    try {
      // Step 1: Send initialize request
      await this.sendRequest('initialize', {
        protocolVersion: '2024-11-05',
        capabilities: {},
        clientInfo: {
          name: 'your-cli',
          version: '1.0.0'
        }
      });

      // Step 2: Send initialized notification
      this.sendNotification('notifications/initialized');
    } catch (error) {
      this.close();
      throw error;
    }
  }

  async callTool(name, args = {}) {
    const response = await this.sendRequest('tools/call', {
      name,
      arguments: args
    });
    return response;
  }

  close() {
    if (this.rl) {
      this.rl.close();
      this.rl = null;
    }
    if (this.child) {
      this.child.kill();
      this.child = null;
    }
    this.rejectAll(new Error('Connection closed'));
  }
}
