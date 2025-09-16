// Simple sound effects for the installer
// Uses system sounds on macOS

import { exec } from 'child_process';

const playSystemSound = (soundName) => {
  // Use macOS afplay command to play system sounds
  if (process.platform === 'darwin') {
    exec(`afplay /System/Library/Sounds/${soundName}.aiff`, (error) => {
      if (error) {
        // Silently fail if sound can't play
      }
    });
  }
};

export const playStartSound = () => {
  // Gentle start sound
  playSystemSound('Hero');
};

export const playSelectSound = () => {
  // Selection confirmation
  playSystemSound('Pop');
};

export const playNavigateSound = () => {
  // Navigation feedback
  playSystemSound('Tink');
};

export const playToggleSound = () => {
  // Toggle state change
  playSystemSound('Pop');
};

export const playCompleteSound = () => {
  // Success/completion sound
  playSystemSound('Glass');
};

export const playErrorSound = () => {
  // Error sound
  playSystemSound('Funk');
};