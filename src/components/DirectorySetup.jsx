import React, { useState, useEffect } from 'react';
import { Box, Text, useInput } from 'ink';
import TextInput from 'ink-text-input';
import os from 'os';
import path from 'path';
import fs from 'fs';

const DirectorySetup = ({ onComplete, defaultPath }) => {
  const [installPath, setInstallPath] = useState(defaultPath);
  const [confirmed, setConfirmed] = useState(false);
  const [showContent, setShowContent] = useState(false);
  const [validationError, setValidationError] = useState('');

  const expandPath = (inputPath) => {
    if (inputPath.startsWith('~')) {
      return path.join(os.homedir(), inputPath.slice(1));
    }
    return inputPath;
  };

  const validatePath = (inputPath) => {
    if (!inputPath || inputPath.trim() === '') {
      return 'Please enter a valid path';
    }

    const fullPath = expandPath(inputPath);
    
    // Check for potentially dangerous paths
    const dangerousPaths = [
      '/',
      '/etc',
      '/usr',
      '/bin',
      '/sbin',
      '/System',
      '/Applications',
      path.join(os.homedir(), 'Library'),
      path.join(os.homedir(), 'Applications')
    ];
    
    if (dangerousPaths.some(dangerous => fullPath === dangerous || fullPath.startsWith(dangerous + '/'))) {
      return 'Cannot install in system directories';
    }

    // Check if parent directory exists
    const parentDir = path.dirname(fullPath);
    try {
      if (!fs.existsSync(parentDir)) {
        return `Parent directory does not exist: ${parentDir}`;
      }
    } catch (error) {
      return 'Invalid path';
    }

    return '';
  };

  // Gentle fade-in
  useEffect(() => {
    setTimeout(() => setShowContent(true), 100);
  }, []);

  useInput((input, key) => {
    if (key.return) {
      if (!confirmed) {
        const error = validatePath(installPath);
        if (error) {
          setValidationError(error);
        } else {
          setValidationError('');
          setConfirmed(true);
        }
      } else {
        onComplete(installPath);
      }
    }
    if ((input === 'n' || input === 'N') && confirmed) {
      setConfirmed(false);
      setValidationError('');
    }
    if ((input === 'y' || input === 'Y') && confirmed) {
      onComplete(installPath);
    }
  });

  const fullPath = expandPath(installPath);

  if (!showContent) return null;

  return (
    <Box flexDirection="column" paddingY={2} paddingX={4}>
      {/* Elegant header */}
      <Box marginBottom={3} flexDirection="column" alignItems="center">
        <Text color="#CD6F47" bold>Installation Directory</Text>
        <Box marginTop={1}>
          <Text color="#DDD9C5" italic>
            Choose where Opus OS will live
          </Text>
        </Box>
      </Box>

      {!confirmed ? (
        <>
          {/* Path input */}
          <Box marginBottom={2} flexDirection="column">
            <Box marginBottom={1}>
              <Text color="#E2AE97">Installation path</Text>
            </Box>
            <Box paddingLeft={2}>
              <Text color="#CD6F47">▸ </Text>
              <TextInput
                value={installPath}
                onChange={setInstallPath}
                placeholder="~/opus-os"
              />
            </Box>
          </Box>

          {/* Expanded path display */}
          <Box marginBottom={3} paddingLeft={2}>
            <Text color="#A69A64" italic>
              Expands to: <Text color="#DDD9C5">{fullPath}</Text>
            </Text>
          </Box>

          {/* Validation error */}
          {validationError && (
            <Box marginBottom={2} paddingLeft={2}>
              <Text color="#E29974">⚠ {validationError}</Text>
            </Box>
          )}

          {/* Navigation hint */}
          <Box flexDirection="column" alignItems="center">
            <Text color="#CBC4A4">━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━</Text>
            <Box marginTop={1}>
              <Text color="#DDD9C5">
                Press <Text italic>Enter</Text> to confirm location • <Text italic>ESC</Text> to go back
              </Text>
            </Box>
          </Box>
        </>
      ) : (
        <>
          {/* Confirmation view */}
          <Box marginBottom={3} flexDirection="column">
            <Text color="#DDD9C5">
              Opus OS will be installed at:
            </Text>
            <Box marginTop={1} paddingLeft={2}>
              <Text color="#E2AE97" bold>{fullPath}</Text>
            </Box>
          </Box>

          {/* Directory preview */}
          <Box marginBottom={3} flexDirection="column">
            <Text color="#DDD9C5" italic>This will create:</Text>
            <Box marginTop={1} flexDirection="column" paddingLeft={2}>
              <Text color="#CBC4A4">◦ {fullPath}/memories</Text>
              <Text color="#CBC4A4">◦ {fullPath}/communication</Text>
              <Text color="#CBC4A4">◦ {fullPath}/todos</Text>
              <Text color="#CBC4A4">◦ {fullPath}/calendar</Text>
              <Text color="#CBC4A4">◦ {fullPath}/projects</Text>
              <Text color="#A69A64" italic>◦ ... and your selected modules</Text>
            </Box>
          </Box>

          {/* Confirmation prompt */}
          <Box flexDirection="column" alignItems="center">
            <Text color="#CBC4A4">━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━</Text>
            <Box marginTop={1}>
              <Text color="#F0EEE5">
                Continue? <Text color="#E2AE97" bold>[Y]</Text>es / <Text color="#A69A64">[N]</Text>o
              </Text>
            </Box>
          </Box>
        </>
      )}
    </Box>
  );
};

export default DirectorySetup;