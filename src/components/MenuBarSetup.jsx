import React, { useState, useEffect } from 'react';
import { Box, Text, useInput } from 'ink';
import { playSelectSound } from '../utils/simple-sound.js';

const MenuBarSetup = ({ onComplete, installPath = '~/opus-os', shellIntegration }) => {
  const [showContent, setShowContent] = useState(false);

  // Gentle fade-in
  useEffect(() => {
    setTimeout(() => setShowContent(true), 100);
  }, []);

  useInput((input, key) => {
    if (key.return) {
      playSelectSound();
      onComplete();
    }
  });

  if (!showContent) return null;

  return (
    <Box flexDirection="column" paddingY={1} paddingX={4}>
      {/* Header */}
      <Box marginBottom={2} flexDirection="column" alignItems="center">
        <Text color="#CD6F47" bold>Menu Bar Control Center</Text>
        <Text color="#DDD9C5" italic>Your OpusOS command center</Text>
      </Box>

      {/* What it does */}
      <Box marginBottom={2} flexDirection="column">
        <Text color="#DDD9C5">The Menu Bar app manages all OpusOS monitors:</Text>
        <Box paddingLeft={2} flexDirection="column">
          <Text color="#CBC4A4">◦ iMessage Monitor - Watches for AI commands</Text>
          <Text color="#CBC4A4">◦ File Organizer - Auto-organizes your files</Text>
          <Text color="#CBC4A4">◦ Background Tasks - Runs silently in the menu bar</Text>
          <Text color="#CBC4A4">◦ Auto-starts on login - Always ready</Text>
        </Box>
      </Box>

      {/* How to use */}
      <Box marginBottom={2} flexDirection="column">
        {shellIntegration && shellIntegration.setupAliases ? (
          <>
            <Text color="#DDD9C5" italic>Great! Since you chose Claude integration:</Text>
            <Box paddingLeft={2} flexDirection="column">
              <Text color="#CBC4A4">◦ The menu bar will auto-start when you use </Text>
              <Text color="#E2AE97" bold>claude</Text>
              <Text color="#CBC4A4">◦ No manual startup needed!</Text>
            </Box>
            <Box marginTop={1}>
              <Text color="#666654" italic>Manual controls are still available:</Text>
            </Box>
          </>
        ) : (
          <Text color="#DDD9C5" italic>After installation, use the local command:</Text>
        )}
        <Box flexDirection="column" paddingLeft={2}>
          <Box>
            <Text color="#E2AE97" bold>{installPath}/bin/opusos monitor</Text>
            <Text color="#A69A64"> - Start the menu bar app</Text>
          </Box>
          <Box>
            <Text color="#E2AE97" bold>{installPath}/bin/opusos status</Text>
            <Text color="#A69A64"> - Check if everything's running</Text>
          </Box>
          <Box>
            <Text color="#E2AE97" bold>{installPath}/bin/opusos stop</Text>
            <Text color="#A69A64"> - Stop all monitors</Text>
          </Box>
        </Box>
      </Box>

      {/* Note about installation */}
      <Box marginBottom={2} alignItems="center">
        <Box borderStyle="round" borderColor="#E2AE97" paddingX={2} paddingY={1}>
          <Text color="#F0EEE5">📍 The menu bar app will be installed with your Opus OS setup</Text>
        </Box>
      </Box>

      {/* Navigation */}
      <Box flexDirection="column" alignItems="center">
        <Text color="#CBC4A4">━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━</Text>
        <Text color="#DDD9C5">
          Press <Text italic>Enter</Text> to continue • <Text italic>ESC</Text> to go back
        </Text>
      </Box>
    </Box>
  );
};

export default MenuBarSetup;