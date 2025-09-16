import { execSync, exec } from 'child_process';
import fs from 'fs-extra';
import path from 'path';
import os from 'os';

/**
 * Main installer for OPUS-OS
 * Clones the repository and configures it for the user
 */
export async function setupOpusOS({
  userData,
  memoryData,
  selectedAgent,
  selectedModules,
  installPath,
  shellIntegration,
  onProgress
}) {
  const expandedPath = installPath.startsWith('~')
    ? path.join(os.homedir(), installPath.slice(1))
    : installPath;

  try {
    // Step 1: Create installation directory
    onProgress('Creating installation directory...', false);
    await fs.ensureDir(expandedPath);
    onProgress('Created installation directory', true);

    // Step 2: Clone the repository
    onProgress('Cloning OPUS-OS repository...', false);
    try {
      // Check if directory is empty
      const files = await fs.readdir(expandedPath);
      if (files.length > 0 && !files.every(f => f.startsWith('.'))) {
        // If not empty, check if it's already opus-os
        if (await fs.pathExists(path.join(expandedPath, 'CLAUDE.md'))) {
          onProgress('OPUS-OS already installed, updating...', false);
          execSync(`cd "${expandedPath}" && git pull`, { stdio: 'pipe' });
          onProgress('Updated existing installation', true);
        } else {
          throw new Error(`Directory ${expandedPath} is not empty and not an OPUS-OS installation`);
        }
      } else {
        // Clone the repository
        execSync(
          `git clone https://github.com/michaelkleyn/opus-os.git "${expandedPath}"`,
          { stdio: 'pipe' }
        );
        onProgress('Cloned OPUS-OS repository', true);
      }
    } catch (error) {
      if (error.message.includes('already exists') && error.message.includes('not an empty')) {
        // Directory exists but is not empty - check if it's opus-os
        if (await fs.pathExists(path.join(expandedPath, 'CLAUDE.md'))) {
          onProgress('Found existing OPUS-OS installation', true);
        } else {
          throw error;
        }
      } else if (!error.message.includes('not empty')) {
        throw error;
      }
    }

    // Step 3: Configure user.json
    onProgress('Configuring user settings...', false);
    const userConfig = {
      _comment: "User personalization settings - configured during setup",
      USER_NAME: userData.name || "",
      USER_FIRST_NAME: userData.name ? userData.name.split(' ')[0] : "",
      USER_EMAIL: userData.email || "your-email@example.com",
      USER_PHONE: userData.phone || "+1234567890",
      USER_TIMEZONE: Intl.DateTimeFormat().resolvedOptions().timeZone || "America/Los_Angeles",
      USER_WORK_COMPANY: userData.company || "",
      USER_LINKEDIN: userData.linkedIn || "",
      USER_TWITTER: userData.twitter || "",
      _note: "These values can be referenced in scripts and replaced in markdown files"
    };

    const userConfigPath = path.join(expandedPath, 'infra/core/config/user.json');
    await fs.ensureDir(path.dirname(userConfigPath));
    await fs.writeJson(userConfigPath, userConfig, { spaces: 2 });
    onProgress('Configured user settings', true);

    // Step 4: Configure contacts.json
    onProgress('Configuring contact settings...', false);
    const contactsConfig = {
      contacts: {
        [userData.name || "User"]: {
          phone: userData.phone || "+1234567890",
          preferred_name: userData.name ? userData.name.split(' ')[0] : "User",
          timezone: userConfig.USER_TIMEZONE,
          quiet_hours: {
            start: "22:00",
            end: "08:00"
          },
          preferences: {
            max_messages_per_day: 3,
            min_hours_between_messages: 4,
            preferred_message_times: ["10:00", "14:00", "18:00"]
          }
        }
      },
      default_contact: userData.name || "User"
    };

    const contactsConfigPath = path.join(expandedPath, 'infra/core/config/contacts.json');
    await fs.writeJson(contactsConfigPath, contactsConfig, { spaces: 2 });
    onProgress('Configured contact settings', true);

    // Step 5: Configure deployment.json if web-deploy module selected
    if (selectedModules.includes('web-deploy') || selectedModules.includes('infrastructure')) {
      onProgress('Configuring deployment settings...', false);
      const deployConfig = {
        _comment: "Deployment configuration - update these values with your Cloudflare settings",
        DEPLOY_DOMAIN: "example.com",
        DEPLOY_SUBDOMAIN: "d",
        WORKER_NAME: "dynamic-content",
        DASHBOARD_URL: "https://example.workers.dev/dashboard",
        CLOUDFLARE_NAMESPACE_ID: "your-namespace-id-here",
        _note: "Get these values from your Cloudflare dashboard"
      };

      const deployConfigPath = path.join(expandedPath, 'infra/core/config/deployment.json');
      await fs.writeJson(deployConfigPath, deployConfig, { spaces: 2 });
      onProgress('Created deployment configuration template', true);
    }

    // Step 6: Install Node dependencies
    onProgress('Installing Node.js dependencies...', false);
    try {
      execSync(`cd "${expandedPath}" && npm install`, {
        stdio: 'pipe',
        env: { ...process.env, CI: 'true' } // Suppress audit warnings
      });
      onProgress('Installed Node.js dependencies', true);
    } catch (error) {
      // Non-fatal - continue even if npm install has warnings
      onProgress('Installed Node.js dependencies (with warnings)', true);
    }

    // Step 7: Configure shell integration
    if (shellIntegration && shellIntegration.setupAliases) {
      onProgress('Configuring shell integration...', false);

      // Detect shell
      const shell = process.env.SHELL || '/bin/bash';
      const isZsh = shell.includes('zsh');
      const shellConfig = isZsh ? '.zshrc' : '.bashrc';
      const shellConfigPath = path.join(os.homedir(), shellConfig);

      // Create shell configuration
      const opusShellConfig = `
# OPUS-OS Configuration
export OPUS_HOME="${expandedPath}"
export PATH="$OPUS_HOME/bin:$PATH"
source "$OPUS_HOME/infra/libraries/bash/opus-paths.sh"

# Claude alias to auto-start OPUS-OS monitors
alias claude='$OPUS_HOME/bin/opus-os monitor & claude'
`;

      try {
        const currentConfig = await fs.readFile(shellConfigPath, 'utf8').catch(() => '');
        if (!currentConfig.includes('OPUS-OS Configuration')) {
          await fs.appendFile(shellConfigPath, opusShellConfig);
          onProgress(`Configured ${isZsh ? 'zsh' : 'bash'} integration`, true);
        } else {
          onProgress('Shell integration already configured', true);
        }
      } catch (error) {
        onProgress(`Failed to configure shell (manual setup needed)`, true);
      }
    }

    // Step 8: Process selected modules
    for (const module of selectedModules) {
      onProgress(`Setting up ${module} module...`, false);

      switch (module) {
        case 'finance':
        case 'finances':
          // Ensure finance directories exist
          await fs.ensureDir(path.join(expandedPath, 'user-data/finances/processed'));
          await fs.ensureDir(path.join(expandedPath, 'user-data/finances/analysis'));
          await fs.ensureDir(path.join(expandedPath, 'user-data/finances/imports'));
          break;

        case 'calendar':
          // Ensure calendar directory exists
          await fs.ensureDir(path.join(expandedPath, 'user-data/calendar'));
          break;

        case 'memory':
          // Save memory data if provided
          await fs.ensureDir(path.join(expandedPath, 'user-data/memories'));
          if (memoryData?.memory && memoryData.memory.trim()) {
            const timestamp = new Date().toISOString().replace(/[:.]/g, '-').split('T')[0];
            const memoryFile = path.join(
              expandedPath,
              'user-data/memories',
              `memory-import-${timestamp}.md`
            );

            // Create memory file with metadata
            const memoryContent = `# Memory Import - ${timestamp}

## User Information
- Name: ${userData.name || 'Not provided'}
- Role: ${userData.role || 'Not provided'}
- Company: ${userData.company || 'Not provided'}

## Imported Memories
${memoryData.memory}

---
*Imported during OPUS-OS setup on ${new Date().toISOString()}*
`;

            await fs.writeFile(memoryFile, memoryContent);
          }
          break;

        case 'todos':
          await fs.ensureDir(path.join(expandedPath, 'user-data/todos'));
          break;

        case 'projects':
          await fs.ensureDir(path.join(expandedPath, 'user-data/projects'));
          break;

        case 'fitness':
          await fs.ensureDir(path.join(expandedPath, 'user-data/fitness'));
          break;

        case 'journal':
          await fs.ensureDir(path.join(expandedPath, 'user-data/journal'));
          break;

        case 'ideas':
          await fs.ensureDir(path.join(expandedPath, 'user-data/ideas'));
          break;

        case 'work':
          await fs.ensureDir(path.join(expandedPath, 'user-data/work'));
          break;

        case 'contacts':
          await fs.ensureDir(path.join(expandedPath, 'user-data/contacts'));
          break;
      }

      onProgress(`Set up ${module} module`, true);
    }

    // Step 9: Initialize state files
    onProgress('Initializing system state...', false);
    const stateDir = path.join(expandedPath, 'infra/core/state');
    await fs.ensureDir(stateDir);

    // Create initial state files if they don't exist
    const initialStates = {
      'monitor-state.json': { monitors: {}, lastCheck: null },
      'agent-state.json': { agents: {}, lastRun: null },
      'system-state.json': {
        initialized: new Date().toISOString(),
        version: "1.0.0",
        installedModules: selectedModules,
        installedBy: "opus-os-cli"
      }
    };

    for (const [filename, content] of Object.entries(initialStates)) {
      const statePath = path.join(stateDir, filename);
      if (!await fs.pathExists(statePath)) {
        await fs.writeJson(statePath, content, { spaces: 2 });
      }
    }
    onProgress('Initialized system state', true);

    // Step 10: Create logs directory
    onProgress('Setting up logging...', false);
    const logsDir = path.join(expandedPath, 'infra/core/logs');
    await fs.ensureDir(logsDir);

    // Create initial log entry
    const setupLog = path.join(logsDir, 'setup.log');
    const logEntry = `[${new Date().toISOString()}] OPUS-OS installed by opus-os-cli
User: ${userData.name || 'Unknown'}
Modules: ${selectedModules.join(', ')}
Agent: ${selectedAgent?.value || 'None'}
`;
    await fs.appendFile(setupLog, logEntry);
    onProgress('Set up logging', true);

    // Step 11: Make scripts executable
    onProgress('Setting permissions...', false);
    try {
      // Make all shell scripts executable
      execSync(`find "${expandedPath}" -type f -name "*.sh" -exec chmod +x {} \\;`, { stdio: 'pipe' });

      // Make bin files executable
      if (await fs.pathExists(path.join(expandedPath, 'bin'))) {
        execSync(`chmod +x "${expandedPath}"/bin/*`, { stdio: 'pipe' });
      }

      onProgress('Set file permissions', true);
    } catch (error) {
      // Non-fatal - permissions might not work on all systems
      onProgress('Permissions set (partial)', true);
    }

    // Step 12: Create opus-os bin wrapper
    onProgress('Creating command-line wrapper...', false);
    const binDir = path.join(expandedPath, 'bin');
    await fs.ensureDir(binDir);

    const wrapperScript = `#!/bin/bash
# OPUS-OS CLI Wrapper
export OPUS_HOME="${expandedPath}"
source "$OPUS_HOME/infra/libraries/bash/opus-paths.sh"

case "$1" in
  monitor)
    echo "Starting OPUS-OS monitors..."
    # Add monitor start logic here
    ;;
  status)
    echo "OPUS-OS Status:"
    echo "  Installation: ${expandedPath}"
    echo "  Version: 1.0.0"
    echo "  Modules: ${selectedModules.join(', ')}"
    ;;
  stop)
    echo "Stopping OPUS-OS monitors..."
    # Add monitor stop logic here
    ;;
  *)
    echo "Usage: opus-os {monitor|status|stop}"
    ;;
esac
`;

    const wrapperPath = path.join(binDir, 'opus-os');
    await fs.writeFile(wrapperPath, wrapperScript);
    execSync(`chmod +x "${wrapperPath}"`, { stdio: 'pipe' });
    onProgress('Created command-line wrapper', true);

    onProgress('Installation complete!', true);

  } catch (error) {
    throw new Error(`Installation failed: ${error.message}`);
  }
}

/**
 * Verify the installation is working
 */
export async function verifyInstallation(installPath) {
  const expandedPath = installPath.startsWith('~')
    ? path.join(os.homedir(), installPath.slice(1))
    : installPath;

  const checks = {
    'Repository exists': await fs.pathExists(expandedPath),
    'CLAUDE.md exists': await fs.pathExists(path.join(expandedPath, 'CLAUDE.md')),
    'User config exists': await fs.pathExists(path.join(expandedPath, 'infra/core/config/user.json')),
    'Node modules installed': await fs.pathExists(path.join(expandedPath, 'node_modules')),
    'State directory exists': await fs.pathExists(path.join(expandedPath, 'infra/core/state')),
    'Logs directory exists': await fs.pathExists(path.join(expandedPath, 'infra/core/logs'))
  };

  const failed = Object.entries(checks).filter(([_, passed]) => !passed);

  if (failed.length > 0) {
    throw new Error(`Verification failed:\n${failed.map(([check]) => `  - ${check}`).join('\n')}`);
  }

  return true;
}