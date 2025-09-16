import { spawn } from 'child_process';

/**
 * Execute a command and stream its output
 */
export function executeCommand(command, options = {}, onUpdate) {
  return new Promise((resolve, reject) => {
    // Parse the command
    const parts = command.split(' ');
    const cmd = parts[0];
    const args = parts.slice(1);

    const child = spawn(cmd, args, {
      ...options,
      shell: true,
      stdio: ['pipe', 'pipe', 'pipe']
    });

    let output = '';
    let errorOutput = '';

    // Handle stdout
    child.stdout.on('data', (data) => {
      const text = data.toString();
      output += text;

      // Parse for specific patterns
      if (text.includes('Writing')) {
        const match = text.match(/Writing.*?([^/]+\.md)/);
        if (match) {
          onUpdate({ type: 'file-created', filename: match[1].replace('.md', '') });
        }
      } else if (text.includes('Created')) {
        const match = text.match(/Created.*?([^/]+\.md)/);
        if (match) {
          onUpdate({ type: 'file-created', filename: match[1].replace('.md', '') });
        }
      }

      // Send Claude's messages
      if (text.trim()) {
        onUpdate({ type: 'claude-content', message: text.trim() });
      }

      // Detect tool usage
      if (text.includes('Using tool:')) {
        const tool = text.split('Using tool:')[1].trim();
        onUpdate({ type: 'claude-tool-use', tool });
      }
    });

    // Handle stderr
    child.stderr.on('data', (data) => {
      errorOutput += data.toString();
    });

    // Handle completion
    child.on('close', (code) => {
      if (code === 0) {
        onUpdate({ type: 'output', data: output });
        resolve({ output, code });
      } else {
        reject(new Error(`Command failed with code ${code}: ${errorOutput}`));
      }
    });

    // Handle errors
    child.on('error', (error) => {
      reject(error);
    });

    // Set timeout
    if (options.timeout) {
      setTimeout(() => {
        child.kill();
        reject(new Error('Command timed out'));
      }, options.timeout);
    }
  });
}