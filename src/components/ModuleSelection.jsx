import React, { useState, useEffect } from 'react';
import { Box, Text, useInput } from 'ink';
import { playNavigateSound, playToggleSound, playSelectSound } from '../utils/simple-sound.js';

const ModuleSelection = ({ onComplete }) => {
  const [selectedModules, setSelectedModules] = useState([
    'calendar',
    'reminders',
    'memory',
    'todos',
    'projects'
  ]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showContent, setShowContent] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  
  // Track if user has made any changes
  const defaultModules = ['calendar', 'reminders', 'memory', 'todos', 'projects'];
  const hasChanges = JSON.stringify(selectedModules.sort()) !== JSON.stringify(defaultModules.sort());

  const modules = [
    { value: 'calendar', label: 'Calendar', description: 'Apple Calendar integration' },
    { value: 'reminders', label: 'Reminders', description: 'Apple Reminders integration' },
    { value: 'messages', label: 'Messages', description: 'iMessage integration', note: 'requires approval' },
    { value: 'memory', label: 'Memory', description: 'Context persistence across sessions' },
    { value: 'todos', label: 'Todos', description: 'Task management system' },
    { value: 'projects', label: 'Projects', description: 'Project documentation' },
    { value: 'fitness', label: 'Fitness', description: 'Workout & nutrition tracking' },
    { value: 'finances', label: 'Finances', description: 'Financial tracking' },
    { value: 'journal', label: 'Journal', description: 'Daily reflections' },
    { value: 'ideas', label: 'Ideas', description: 'Creative sparks & research' },
    { value: 'work', label: 'Work', description: 'Work-related files' },
    { value: 'notion', label: 'Notion', description: 'Notion workspace integration' },
    { value: 'contacts', label: 'Contacts', description: 'Contact management' },
    { value: 'infrastructure', label: 'Infrastructure', description: 'Advanced: web deploy, menu bar', note: 'optional' }
  ];

  // Calculate grid position
  const numColumns = 2;
  const numRows = Math.ceil(modules.length / numColumns);
  const currentRow = Math.floor(currentIndex / numColumns);
  const currentCol = currentIndex % numColumns;

  // Gentle fade-in
  useEffect(() => {
    setTimeout(() => setShowContent(true), 100);
  }, []);

  useInput((input, key) => {
    if (showConfirmation) {
      // Handle confirmation dialog
      if (input === 'y' || input === 'Y') {
        playSelectSound();
        onComplete(selectedModules);
      } else if (input === 'n' || input === 'N') {
        setShowConfirmation(false);
        playNavigateSound();
      }
      return;
    }
    
    if (key.upArrow || input === 'k') {
      const newRow = Math.max(0, currentRow - 1);
      const newIndex = newRow * numColumns + currentCol;
      if (newIndex !== currentIndex) {
        setCurrentIndex(newIndex);
        playNavigateSound();
      }
    }
    if (key.downArrow || input === 'j') {
      const newRow = Math.min(numRows - 1, currentRow + 1);
      const newIndex = newRow * numColumns + currentCol;
      if (newIndex < modules.length && newIndex !== currentIndex) {
        setCurrentIndex(newIndex);
        playNavigateSound();
      }
    }
    if (key.leftArrow || input === 'h') {
      if (currentCol > 0) {
        setCurrentIndex(currentIndex - 1);
        playNavigateSound();
      }
    }
    if (key.rightArrow || input === 'l') {
      if (currentCol < numColumns - 1 && currentIndex + 1 < modules.length) {
        setCurrentIndex(currentIndex + 1);
        playNavigateSound();
      }
    }
    if (input === ' ') {
      const module = modules[currentIndex].value;
      if (selectedModules.includes(module)) {
        setSelectedModules(selectedModules.filter(m => m !== module));
      } else {
        setSelectedModules([...selectedModules, module]);
      }
      playToggleSound();
    }
    if (key.return && selectedModules.length > 0) {
      if (!hasChanges) {
        // Show confirmation if no changes made
        setShowConfirmation(true);
        playNavigateSound();
      } else {
        playSelectSound();
        onComplete(selectedModules);
      }
    }
  });

  if (!showContent) return null;

  return (
    <Box flexDirection="column">
      {/* Show confirmation dialog if needed */}
      {showConfirmation ? (
        <Box flexDirection="column" alignItems="center" paddingY={4}>
          <Box marginBottom={3} flexDirection="column" alignItems="center">
            <Text color="#E2AE97" bold>Hold on!</Text>
            <Box marginTop={2}>
              <Text color="#DDD9C5">You haven't selected any additional modules.</Text>
            </Box>
            <Box marginTop={1}>
              <Text color="#DDD9C5">The default modules (Calendar, Reminders, Memory, Todos, Projects)</Text>
            </Box>
            <Box marginTop={1}>
              <Text color="#DDD9C5">are already selected.</Text>
            </Box>
          </Box>
          
          <Box marginTop={3} marginBottom={3}>
            <Text color="#F0EEE5" bold>Continue with just the defaults?</Text>
          </Box>
          
          <Box flexDirection="column" alignItems="center">
            <Text color="#CBC4A4">{'━'.repeat(80)}</Text>
            <Box marginTop={1}>
              <Text color="#DDD9C5">
                <Text color="#E2AE97" bold>[Y]</Text>es, continue / <Text color="#A69A64">[N]</Text>o, go back
              </Text>
            </Box>
          </Box>
        </Box>
      ) : (
        <>
          {/* Elegant header */}
          <Box marginBottom={3} flexDirection="column" alignItems="center">
            <Text color="#CD6F47" bold>Module Selection</Text>
            <Box marginTop={1}>
              <Text color="#DDD9C5" italic>
                Choose the capabilities for your AI assistant
              </Text>
            </Box>
          </Box>

      {/* Module grid with 2 columns */}
      <Box flexDirection="column" marginBottom={2}>
        {Array.from({ length: numRows }, (_, rowIndex) => (
          <Box key={rowIndex} marginBottom={1}>
            {Array.from({ length: numColumns }, (_, colIndex) => {
              const index = rowIndex * numColumns + colIndex;
              if (index >= modules.length) {
                return <Box key={colIndex} width="50%" />; // Empty space
              }
              
              const module = modules[index];
              const isSelected = selectedModules.includes(module.value);
              const isCurrent = index === currentIndex;
              
              return (
                <Box key={module.value} width="50%" paddingRight={2}>
                  <Box>
                    <Box width={4}>
                      <Text color={isCurrent ? '#E2AE97' : '#A69A64'}>
                        {isSelected ? '[•]' : '[ ]'}
                      </Text>
                    </Box>
                    <Box flexDirection="column" flexGrow={1}>
                      <Box>
                        <Text color={isCurrent ? '#F0EEE5' : '#DDD9C5'} bold={isCurrent}>
                          {module.label}
                        </Text>
                        {module.note && (
                          <Text color="#A69A64" italic> ({module.note})</Text>
                        )}
                      </Box>
                      <Box paddingLeft={1}>
                        <Text color={isCurrent ? '#CBC4A4' : '#A69A64'} italic>
                          {module.description}
                        </Text>
                      </Box>
                    </Box>
                  </Box>
                </Box>
              );
            })}
          </Box>
        ))}
      </Box>

      {/* Status bar */}
      <Box marginTop={1} marginBottom={2}>
        <Text color="#DDD9C5">
          Selected: <Text color="#E2AE97" bold>{selectedModules.length}</Text> modules
        </Text>
      </Box>

          {/* Navigation hints */}
          <Box flexDirection="column" alignItems="center">
            <Text color="#CBC4A4">{'━'.repeat(80)}</Text>
            <Box marginTop={1}>
              <Text color="#DDD9C5">
                <Text italic>↑↓←→</Text> Navigate • <Text italic>Space</Text> to toggle • <Text italic>Enter</Text> to continue • <Text italic>ESC</Text> to go back
              </Text>
            </Box>
          </Box>
        </>
      )}
    </Box>
  );
};

export default ModuleSelection;