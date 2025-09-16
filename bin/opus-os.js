#!/usr/bin/env node

import { program } from 'commander';
import { render } from 'ink';
import React from 'react';
import App from '../src/App.js';

program
  .name('opus-os')
  .description('Installation and setup wizard for OPUS-OS')
  .version('1.0.0');

program
  .command('init')
  .description('Initialize OPUS-OS on your system')
  .action(() => {
    render(React.createElement(App));
  });

program
  .command('update')
  .description('Update OPUS-OS to the latest version')
  .action(() => {
    console.log('Update functionality coming soon...');
  });

program
  .command('config')
  .description('Reconfigure OPUS-OS settings')
  .action(() => {
    console.log('Configuration editor coming soon...');
  });

// Default action
if (!process.argv.slice(2).length) {
  render(React.createElement(App));
} else {
  program.parse();
}