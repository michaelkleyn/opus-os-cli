import React, { useState, useEffect } from 'react';
import { Box, Text, useInput } from 'ink';
import { playNavigateSound, playSelectSound } from '../utils/simple-sound.js';

const ShellIntegration = ({ onComplete, installPath = '~/opus-os' }) => {
  const [showContent, setShowContent] = useState(false);
  const [selection, setSelection] = useState(0); // 0 = Yes, 1 = No

  useEffect(() => {
    const timer = setTimeout(() => setShowContent(true), 100);
    return () => clearTimeout(timer);
  }, []);

  useInput((input, key) => {
    if (!showContent) return;
    
    if (key.upArrow || key.downArrow || input === 'k' || input === 'j') {
      playNavigateSound();
      setSelection(prev => prev === 0 ? 1 : 0);
    } else if (key.return) {
      playNavigateSound();
      onComplete({ 
        setupAliases: selection === 0,
        selectedTools: selection === 0 ? ['claude'] : []
      });
    }
  });

  return (
    <Box flexDirection="column" paddingX={3} paddingY={1}>
      {/* Header */}
      <Box marginBottom={2} flexDirection="column" alignItems="center">
        <Text color="#E2AE97" bold>🚀 Shell Integration</Text>
        <Text color="#A69A64" dimColor>Auto-start Opus OS with your AI tools</Text>
      </Box>

      {/* Question */}
      <Box marginBottom={3}>
        <Text color="#F0EEE5">
          Would you like Opus OS to start automatically when you use Claude?
        </Text>
      </Box>

      {/* Yes/No Options */}
      <Box flexDirection="column" marginBottom={2}>
        <Box>
          <Text color={selection === 0 ? '#E2AE97' : '#8B8472'} bold={selection === 0}>
            {selection === 0 ? '▸ ' : '  '}Yes, auto-start with Claude
          </Text>
        </Box>
        <Box>
          <Text color={selection === 1 ? '#E2AE97' : '#8B8472'} bold={selection === 1}>
            {selection === 1 ? '▸ ' : '  '}No, I'll start it manually
          </Text>
        </Box>
      </Box>

      {/* Info */}
      <Box marginTop={2} flexDirection="column">
        <Text color="#666654" italic>
          {selection === 0 ? (
            'This will modify your shell config to add a Claude alias'
          ) : (
            `You can start Opus OS manually with: ${installPath}/bin/opusos monitor`
          )}
        </Text>
      </Box>

      {/* Navigation hints */}
      <Box flexDirection="column" alignItems="center" marginTop={3}>
        <Text color="#CBC4A4">━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━</Text>
        <Box marginTop={1}>
          <Text color="#DDD9C5">
            <Text italic>↑↓</Text> Navigate • <Text italic>Enter</Text> to continue • <Text italic>ESC</Text> to go back
          </Text>
        </Box>
      </Box>
    </Box>
  );
};

export default ShellIntegration;