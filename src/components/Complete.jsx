import React, { useEffect, useState } from 'react';
import { Box, Text } from 'ink';
import { playCompleteSound } from '../utils/simple-sound.js';

const Complete = ({ onComplete, installPath = '~/opus-os', shellIntegration }) => {
  const [showContent, setShowContent] = useState(false);
  const [countdown, setCountdown] = useState(5);

  useEffect(() => {
    setTimeout(() => {
      setShowContent(true);
      playCompleteSound();
    }, 100);
  }, []);

  useEffect(() => {
    if (!showContent) return;
    
    const timer = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          // Use setTimeout to avoid render-phase updates
          setTimeout(() => onComplete(), 0);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [showContent, onComplete]);

  if (!showContent) return null;

  return (
    <Box flexDirection="column" paddingY={2} paddingX={4}>
      {/* Success header */}
      <Box marginBottom={3} flexDirection="column" alignItems="center">
        <Text color="#E2AE97" bold>Opus OS Successfully Installed</Text>
        <Box marginTop={1}>
          <Text color="#DDD9C5" italic>
            Your AI assistant is ready to serve
          </Text>
        </Box>
      </Box>

      {/* What's been set up */}
      <Box marginBottom={3} flexDirection="column">
        <Text color="#DDD9C5" italic>Your AI assistant now has:</Text>
        <Box flexDirection="column" paddingLeft={2} marginTop={1}>
          <Text color="#CBC4A4">◦ Tools centralized at {installPath}/tools</Text>
          <Text color="#CBC4A4">◦ Data organized in {installPath}/data</Text>
          <Text color="#CBC4A4">◦ Active workspace at {installPath}/workspace</Text>
          <Text color="#CBC4A4">◦ Privacy-first local storage</Text>
        </Box>
      </Box>

      {/* Next steps with elegant styling */}
      <Box marginBottom={3} flexDirection="column">
        <Text color="#DDD9C5" bold>To complete setup:</Text>
        <Box flexDirection="column" paddingLeft={2} marginTop={1}>
          {shellIntegration && shellIntegration.setupAliases ? (
            <>
              <Box marginBottom={1}>
                <Text color="#F0EEE5">1. Restart your terminal or run: </Text>
                <Text color="#E2AE97" bold>source ~/.zshrc</Text>
              </Box>
              <Box marginBottom={1}>
                <Text color="#F0EEE5">2. Your AI tools will now auto-start Opus OS</Text>
              </Box>
              <Box marginBottom={1}>
                <Text color="#F0EEE5">3. Add </Text>
                <Text color="#E2AE97" italic>{installPath}</Text>
                <Text color="#F0EEE5"> to your AI's configuration</Text>
              </Box>
              <Box>
                <Text color="#F0EEE5">4. Grant permissions for calendar and reminders</Text>
              </Box>
            </>
          ) : (
            <>
              <Box marginBottom={1}>
                <Text color="#F0EEE5">1. Check your installation: </Text>
                <Text color="#E2AE97" bold>opusos status</Text>
              </Box>
              <Box marginBottom={1}>
                <Text color="#F0EEE5">2. Add </Text>
                <Text color="#E2AE97" italic>{installPath}</Text>
                <Text color="#F0EEE5"> to your AI's configuration</Text>
              </Box>
              <Box marginBottom={1}>
                <Text color="#F0EEE5">3. Grant permissions for calendar and reminders</Text>
              </Box>
              <Box>
                <Text color="#F0EEE5">4. Start building with your AI companion</Text>
              </Box>
            </>
          )}
        </Box>
      </Box>

      {/* Documentation reference */}
      <Box marginBottom={3} flexDirection="column" alignItems="center">
        <Text color="#A69A64" italic>
          Full documentation at github.com/michaelkleyn/opus-os
        </Text>
      </Box>

      {/* Countdown with divider */}
      <Box flexDirection="column" alignItems="center">
        <Text color="#CBC4A4">━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━</Text>
        <Box marginTop={1}>
          <Text color="#A69A64">
            Closing in {countdown} second{countdown !== 1 ? 's' : ''}...
          </Text>
        </Box>
      </Box>
    </Box>
  );
};

export default Complete;