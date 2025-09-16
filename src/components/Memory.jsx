import React, { useState, useEffect, useRef } from 'react';
import { Box, Text, useInput } from 'ink';

const Memory = ({ onComplete, userData }) => {
  const [currentStep, setCurrentStep] = useState('intro'); // 'intro', 'input', 'confirm'
  const [showContent, setShowContent] = useState(false);
  const [animationFrame, setAnimationFrame] = useState(0);
  const [displayText, setDisplayText] = useState('');
  const [cursorPos, setCursorPos] = useState(0);
  const [pasteMap, setPasteMap] = useState({}); // Maps paste placeholders to actual content

  // Use refs for paste buffering to avoid stale closures
  const pasteBuffer = useRef({ content: '', timestamp: 0 });
  const pasteTimeout = useRef(null);

  // Animation patterns matching the style guide
  const memoryPatterns = ['◊', '◈', '◆', '◇', '◊'];
  const loadingDots = ['   ', '.  ', '.. ', '...'];

  // Gentle fade-in and animation
  useEffect(() => {
    setTimeout(() => setShowContent(true), 100);

    // Animate the memory patterns
    const interval = setInterval(() => {
      setAnimationFrame(prev => (prev + 1) % memoryPatterns.length);
    }, 400);

    return () => clearInterval(interval);
  }, []);

  // Build the actual memory text by replacing placeholders with paste content
  const buildMemoryText = () => {
    let result = displayText;
    Object.entries(pasteMap).forEach(([placeholder, content]) => {
      result = result.replace(placeholder, content);
    });
    return result;
  };

  // Process accumulated paste buffer
  const processPasteBuffer = () => {
    if (pasteBuffer.current.content) {
      const normalizedText = pasteBuffer.current.content.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
      const lines = normalizedText.split('\n').length;
      const pasteNum = Object.keys(pasteMap).length + 1;
      const placeholder = `[Pasted Text #${pasteNum} +${lines} lines]`;

      // Insert placeholder at cursor position
      const newText = displayText.slice(0, cursorPos) + placeholder + displayText.slice(cursorPos);
      setDisplayText(newText);
      setCursorPos(prev => prev + placeholder.length);

      // Store the mapping
      setPasteMap(prev => ({ ...prev, [placeholder]: pasteBuffer.current.content }));

      // Clear buffer
      pasteBuffer.current = { content: '', timestamp: 0 };
    }
  };

  // Custom input handling
  useInput((input, key) => {
    if (currentStep === 'intro') {
      if (key.return || input === ' ') {
        setCurrentStep('input');
      }
    } else if (currentStep === 'input') {
      // Check for paste (multiple characters at once)
      if (input && input.length > 10) {
        const now = Date.now();

        // Clear any existing timeout
        if (pasteTimeout.current) {
          clearTimeout(pasteTimeout.current);
        }

        // If this comes within 50ms of last paste, accumulate
        if (now - pasteBuffer.current.timestamp < 50) {
          pasteBuffer.current.content += '\n' + input;
        } else {
          // New paste sequence
          pasteBuffer.current = { content: input, timestamp: now };
        }

        // Set timeout to process accumulated pastes
        pasteTimeout.current = setTimeout(processPasteBuffer, 100);
        return;
      }

      // Handle Enter
      if (key.return) {
        const memoryText = buildMemoryText();
        if (memoryText.trim()) {
          setCurrentStep('confirm');
        }
      } else if (key.backspace || key.delete) {
        if (cursorPos > 0) {
          // Check if we're about to delete part of a paste placeholder
          const beforeCursor = displayText.slice(0, cursorPos);
          const afterCursor = displayText.slice(cursorPos);

          // Find if cursor is inside or at the end of a placeholder
          const placeholderMatch = beforeCursor.match(/\[Pasted Text #\d+ \+\d+ lines\]$/);
          if (placeholderMatch) {
            // Delete the entire placeholder
            const placeholderStart = cursorPos - placeholderMatch[0].length;
            setDisplayText(displayText.slice(0, placeholderStart) + afterCursor);
            setCursorPos(placeholderStart);
            // Remove from paste map
            const newMap = { ...pasteMap };
            delete newMap[placeholderMatch[0]];
            setPasteMap(newMap);
          } else {
            // Normal character deletion
            setDisplayText(displayText.slice(0, cursorPos - 1) + afterCursor);
            setCursorPos(cursorPos - 1);
          }
        }
      } else if (key.leftArrow && cursorPos > 0) {
        setCursorPos(cursorPos - 1);
      } else if (key.rightArrow && cursorPos < displayText.length) {
        setCursorPos(cursorPos + 1);
      } else if (input) {
        // Normal character input
        const newText = displayText.slice(0, cursorPos) + input + displayText.slice(cursorPos);
        setDisplayText(newText);
        setCursorPos(cursorPos + 1);
      }
    } else if (currentStep === 'confirm') {
      if (input === 'y' || input === 'Y') {
        onComplete({ memory: buildMemoryText() });
      } else if (input === 'n' || input === 'N') {
        setCurrentStep('input');
      } else if (input === 's' || input === 'S') {
        onComplete({ memory: '' });
      }
    }
  });

  if (!showContent) return null;

  return (
    <Box flexDirection="column" alignItems="center">
      {/* Header with memory patterns */}
      <Box marginBottom={2} flexDirection="column" alignItems="center">
        <Box>
          <Text color="#A69A64"> {memoryPatterns[animationFrame]} </Text>
          <Text color="#CD6F47" bold>Memory Import</Text>
          <Text color="#A69A64"> {memoryPatterns[animationFrame]} </Text>
        </Box>
        <Box marginTop={1}>
          <Text color="#DDD9C5" italic>
            Bringing your context forward
          </Text>
        </Box>
      </Box>

      {/* Main content area */}
      <Box width={80} flexDirection="column">
        {currentStep === 'intro' && (
          <Box flexDirection="column" alignItems="center">
            <Box marginBottom={2} paddingX={2}>
              <Text color="#F0EEE5" wrap="wrap">
                Now is the time to provide Opus OS text about who you are.
              </Text>
            </Box>

            <Box marginBottom={1} paddingX={2}>
              <Text color="#DDD9C5" wrap="wrap">
                This could be notes, writing, OR more importantly — the memories
                that other Chat Apps might have stored for you.
              </Text>
            </Box>

            <Box marginBottom={2} paddingX={2}>
              <Text color="#E2AE97" wrap="wrap">
                Go ahead and gather it all, we can wait{loadingDots[animationFrame % 4]}
              </Text>
            </Box>

            {/* Examples box */}
            <Box
              borderStyle="round"
              borderColor="#A69A64"
              paddingX={2}
              paddingY={1}
              marginBottom={2}
              width={70}
            >
              <Box flexDirection="column">
                <Text color="#CBC4A4" bold>Examples:</Text>
                <Text color="#DDD9C5">• Personal preferences</Text>
                <Text color="#DDD9C5">• Project context</Text>
                <Text color="#DDD9C5">• Chat app memories</Text>
              </Box>
            </Box>

            <Box marginTop={1}>
              <Text color="#F0EEE5" bold>
                Press <Text color="#E2AE97" italic>Enter</Text> when ready to paste • <Text italic>ESC</Text> to go back
              </Text>
            </Box>
          </Box>
        )}

        {currentStep === 'input' && (
          <Box flexDirection="column">
            <Box marginBottom={2}>
              <Text color="#DDD9C5">
                Type or paste your memory text below:
              </Text>
            </Box>

            <Box
              borderStyle="round"
              borderColor={Object.keys(pasteMap).length > 0 ? "#E2AE97" : "#A69A64"}
              paddingX={2}
              paddingY={1}
              minHeight={10}
              flexDirection="column"
            >
              <Text>
                {displayText.slice(0, cursorPos)}
                {cursorPos < displayText.length ? (
                  <>
                    <Text backgroundColor="#E2AE97" color="#000000">{displayText[cursorPos]}</Text>
                    {displayText.slice(cursorPos + 1)}
                  </>
                ) : (
                  <Text backgroundColor="#E2AE97" color="#000000"> </Text>
                )}
              </Text>
            </Box>

            <Box marginTop={2} flexDirection="column">
              <Text color="#CBC4A4">
                <Text color="#E2AE97" italic>Enter</Text> to continue •
                <Text color="#E2AE97" italic> Esc</Text> to skip
              </Text>
              {Object.keys(pasteMap).length > 0 && (
                <Box marginTop={1}>
                  <Text color="#A69A64">
                    {Object.keys(pasteMap).length} paste{Object.keys(pasteMap).length > 1 ? 's' : ''} captured
                  </Text>
                </Box>
              )}
            </Box>
          </Box>
        )}

        {currentStep === 'confirm' && (
          <Box flexDirection="column" alignItems="center">
            <Box marginBottom={3}>
              <Text color="#F0EEE5">
                Memory captured successfully!
              </Text>
            </Box>

            <Box
              borderStyle="round"
              borderColor="#A69A64"
              paddingX={2}
              paddingY={1}
              marginBottom={3}
              width={70}
              maxHeight={10}
            >
              <Text color="#DDD9C5" wrap="wrap">
                {displayText.substring(0, 200)}
                {displayText.length > 200 && '...'}
              </Text>
            </Box>

            <Box flexDirection="column" alignItems="center">
              <Text color="#DDD9C5">
                Ready to continue with this memory?
              </Text>
              <Box marginTop={1}>
                <Text color="#E2AE97">
                  [Y]es, continue • [N]o, edit • [S]kip memory
                </Text>
              </Box>
            </Box>
          </Box>
        )}
      </Box>

      {/* Bottom decoration */}
      <Box flexDirection="column" alignItems="center" marginTop={3}>
        <Text color="#CBC4A4">{'━'.repeat(80)}</Text>
        {currentStep === 'intro' && (
          <Box marginTop={1}>
            <Text color="#A69A64" italic>
              {userData.name ? `Building ${userData.name}'s assistant` : 'Building your personal assistant'}
            </Text>
          </Box>
        )}
        {currentStep === 'input' && (
          <Box marginTop={1}>
            <Text color="#DDD9C5">
              <Text italic>Enter</Text> to confirm • <Text italic>ESC</Text> to go back
            </Text>
          </Box>
        )}
        {currentStep === 'confirm' && (
          <Box marginTop={1}>
            <Text color="#DDD9C5">
              <Text italic>ESC</Text> to go back
            </Text>
          </Box>
        )}
      </Box>
    </Box>
  );
};

export default Memory;
