import React, { useState, useEffect } from 'react';
import { Box, Text, useInput } from 'ink';
import Spinner from 'ink-spinner';
import { execSync } from 'child_process';
import { playNavigateSound, playSelectSound } from '../utils/simple-sound.js';

const agents = [
  {
    label: 'Claude Code (Anthropic)',
    value: 'claude-code',
    command: 'claude',
    installUrl: 'https://github.com/anthropics/claude-code',
    description: 'Official Claude CLI from Anthropic'
  },
  {
    label: 'Codex (OpenAI)',
    value: 'codex',
    command: 'codex',
    installUrl: 'https://github.com/openai/codex',
    description: 'OpenAI Codex CLI'
  },
  {
    label: 'Gemini CLI (Google)',
    value: 'gemini-cli',
    command: 'gemini',
    installUrl: 'https://github.com/google-gemini/gemini-cli',
    description: 'Google Gemini CLI'
  }
];

const AgentPicker = ({ onComplete }) => {
  const [checking, setChecking] = useState(true);
  const [availableAgents, setAvailableAgents] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showContent, setShowContent] = useState(false);

  useEffect(() => {
    // Check which agents are installed
    const checkAgents = async () => {
      const available = [];

      for (const agent of agents) {
        try {
          execSync(`which ${agent.command}`, { stdio: 'ignore' });
          available.push(agent);
        } catch (error) {
          // Agent not installed
        }
      }

      setAvailableAgents(available);
      setChecking(false);
      // Gentle fade-in
      setTimeout(() => setShowContent(true), 100);
    };

    checkAgents();
  }, []);

  // Handle keyboard navigation
  useInput((input, key) => {
    if (!showContent || checking || availableAgents.length === 0) return;

    if (key.upArrow || input === 'k') {
      if (currentIndex > 0) {
        setCurrentIndex(currentIndex - 1);
        playNavigateSound();
      }
    }
    if (key.downArrow || input === 'j') {
      if (currentIndex < availableAgents.length - 1) {
        setCurrentIndex(currentIndex + 1);
        playNavigateSound();
      }
    }
    if (key.return) {
      const selectedAgent = availableAgents[currentIndex];
      playSelectSound();
      onComplete({ agent: selectedAgent.value, command: selectedAgent.command });
    }
  });

  if (checking) {
    return (
      <Box flexDirection="column" paddingY={2} paddingX={4} alignItems="center">
        <Text color="#DDD9C5">
          <Spinner type="dots" color="#CD6F47" /> Checking for installed AI agents...
        </Text>
      </Box>
    );
  }

  if (availableAgents.length === 0 && showContent) {
    return (
      <Box flexDirection="column" paddingY={2} paddingX={4}>
        {/* Header */}
        <Box marginBottom={3} flexDirection="column" alignItems="center">
          <Text color="#E2AE97" bold>⚠️  No AI Agents Detected</Text>
          <Box marginTop={1}>
            <Text color="#DDD9C5">
              Opus OS requires an AI agent CLI to function
            </Text>
          </Box>
        </Box>

        {/* Agent list */}
        <Box flexDirection="column" marginBottom={3}>
          <Text color="#F0EEE5" bold marginBottom={1}>Please install one of the following:</Text>
          {agents.map((agent) => (
            <Box key={agent.value} marginBottom={2} flexDirection="column">
              <Text color="#DDD9C5">
                • <Text color="#F0EEE5" bold>{agent.label}</Text>
              </Text>
              <Box paddingLeft={2}>
                <Text color="#A69A64" italic>{agent.description}</Text>
              </Box>
              <Box paddingLeft={2}>
                <Text color="#87ABB6">{agent.installUrl}</Text>
              </Box>
            </Box>
          ))}
        </Box>

        {/* Instructions */}
        <Box flexDirection="column" alignItems="center">
          <Text color="#CBC4A4">━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━</Text>
          <Box marginTop={1}>
            <Text color="#E2AE97">
              After installing an agent, please run <Text bold>'opus-os'</Text> again
            </Text>
          </Box>
        </Box>
      </Box>
    );
  }

  if (!showContent) return null;

  return (
    <Box flexDirection="column" paddingY={2} paddingX={4}>
      {/* Elegant header */}
      <Box marginBottom={3} flexDirection="column" alignItems="center">
        <Text color="#CD6F47" bold>Select Your AI Agent</Text>
        <Box marginTop={1}>
          <Text color="#DDD9C5" italic>
            Choose the AI agent that Opus OS will use for automation
          </Text>
        </Box>
      </Box>

      {/* Agent list */}
      <Box flexDirection="column" marginBottom={2}>
        {availableAgents.map((agent, index) => {
          const isCurrent = index === currentIndex;

          return (
            <Box key={agent.value} marginBottom={1}>
              <Box>
                <Box width={4}>
                  <Text color={isCurrent ? '#E2AE97' : '#A69A64'}>
                    {isCurrent ? '▸' : ' '}
                  </Text>
                </Box>
                <Box flexDirection="column">
                  <Text color={isCurrent ? '#F0EEE5' : '#DDD9C5'} bold={isCurrent}>
                    {agent.label}
                  </Text>
                  <Box paddingLeft={1}>
                    <Text color={isCurrent ? '#CBC4A4' : '#A69A64'} italic>
                      {agent.description}
                    </Text>
                  </Box>
                </Box>
              </Box>
            </Box>
          );
        })}
      </Box>

      {/* Status */}
      {availableAgents.length < agents.length && (
        <Box marginTop={1} marginBottom={2}>
          <Text color="#A69A64" italic>
            Note: {agents.length - availableAgents.length} other agent(s) not installed
          </Text>
        </Box>
      )}

      {/* Navigation hints */}
      <Box flexDirection="column" alignItems="center">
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

export default AgentPicker;
