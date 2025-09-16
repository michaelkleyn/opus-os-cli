import React, { useEffect, useState } from 'react';
import { Box, Text, useInput, useStdin } from 'ink';
import Spinner from 'ink-spinner';
import { ElegantDots, OpusLoader } from './CustomAnimations.jsx';
import { playStartSound, playSelectSound } from '../utils/simple-sound.js';

// Custom left-to-right gradient component for the ASCII art
const CustomGradientText = ({ children }) => {
  const lines = children.split('\n');

  // Gradient colors from #CD6F47 to #F0EEE5
  const gradientColors = [
    '#CD6F47', // Start color (medium coral)
    '#D47D56',
    '#DB8B65',
    '#E29974',
    '#E5A583',
    '#E8B192',
    '#EBBDA1',
    '#EEC9B0',
    '#F0D5BF',
    '#F0E1CE',
    '#F0EEE5', // End color (cream)
  ];

  return (
    <Box flexDirection="column">
      {lines.map((line, lineIndex) => {
        const maxLength = Math.max(...lines.map(l => l.length));

        return (
          <Box key={lineIndex}>
            {line.split('').map((char, charIndex) => {
              // Calculate color based on character position (left to right)
              const colorIndex = Math.min(
                Math.floor((charIndex / maxLength) * gradientColors.length),
                gradientColors.length - 1
              );

              return (
                <Text key={charIndex} color={gradientColors[colorIndex]}>
                  {char}
                </Text>
              );
            })}
          </Box>
        );
      })}
    </Box>
  );
};

const Welcome = ({ onComplete }) => {
  const { isRawModeSupported } = useStdin();
  const [showContent, setShowContent] = useState(false);
  const [showSubtitle, setShowSubtitle] = useState(false);
  const [showFeatures, setShowFeatures] = useState(false);
  const [showCTA, setShowCTA] = useState(false);

  useInput((input, key) => {
    if (key.return) {
      playSelectSound();
      onComplete();
    }
  }, { isActive: isRawModeSupported });

  // Gentle fade-in animation with startup sound
  useEffect(() => {
    setTimeout(() => {
      setShowContent(true);
      playStartSound();
    }, 100);
    setTimeout(() => setShowSubtitle(true), 400);
    setTimeout(() => setShowFeatures(true), 700);
    setTimeout(() => setShowCTA(true), 1000);
  }, []);

  // Auto-advance for non-interactive environments
  useEffect(() => {
    if (!isRawModeSupported) {
      const timer = setTimeout(onComplete, 4000);
      return () => clearTimeout(timer);
    }
  }, [isRawModeSupported, onComplete]);

  const asciiLogo = `  .g8""8q. \`7MM"""Mq.\`7MMF'   \`7MF'.M"""bgd       .g8""8q.    .M"""bgd 
.dP'    \`YM. MM   \`MM. MM       M ,MI    "Y     .dP'    \`YM. ,MI    "Y 
dM'      \`MM MM   ,M9  MM       M \`MMb.         dM'      \`MM \`MMb.     
MM        MM MMmmdM9   MM       M   \`YMMNq.     MM        MM   \`YMMNq. 
MM.      ,MP MM        MM       M .     \`MM     MM.      ,MP .     \`MM 
\`Mb.    ,dP' MM        YM.     ,M Mb     dM     \`Mb.    ,dP' Mb     dM 
  \`"bmmd"' .JMML.       \`bmmmmd"' P"Ybmmd"        \`"bmmd"'   P"Ybmmd"  `;

  return (
    <Box flexDirection="column" paddingY={2} paddingX={4}>
      {/* Beautiful Georgia-style ASCII art with left-to-right gradient */}
      {showContent && (
        <Box flexDirection="column" alignItems="center" marginBottom={2}>
          <CustomGradientText>{asciiLogo}</CustomGradientText>
        </Box>
      )}

      {/* Friendly subtitle with elegant typography */}
      {showSubtitle && (
        <Box marginBottom={3} flexDirection="column" alignItems="center">
          <Text color="#F0EEE5" italic>
            Your AI's operating system
          </Text>
          <Box marginTop={1}>
            <Text color="#DDD9C5">
              A thoughtful framework for building your AI assistant
            </Text>
          </Box>
          <Box>
            <Text color="#DDD9C5">
              that lives on your home computer, but is available everywhere.
            </Text>
          </Box>
        </Box>
      )}

      {/* Gentle call to action with serif-style emphasis */}
      {showCTA && (
        <Box flexDirection="column" gap={1} alignItems="center">
          <Box marginTop={1}>
            <Text color="#CBC4A4">━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━</Text>
          </Box>
          <Box>
            <Text color="#F0EEE5">
              {isRawModeSupported ? (
                <>Press <Text color="#E2AE97" bold italic>Enter</Text> to begin setup</>
              ) : (
                <Text italic>Starting setup...</Text>
              )}
            </Text>
          </Box>

          {/* Subtle loading indicator with custom animation */}
          <Box>
            <Text color="#CD6F47">
              <ElegantDots speed={300} color="#CD6F47" />
            </Text>
            <Text color="#CD6F47" italic> Preparing installation</Text>
          </Box>
        </Box>
      )}
    </Box>
  );
};

export default Welcome;
