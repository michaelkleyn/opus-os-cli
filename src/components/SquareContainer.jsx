import React from 'react';
import { Box, Text } from 'ink';

const SquareContainer = ({ children, width = 90, height = 40 }) => {
  // Create a container with fixed dimensions
  // Now supports different width and height values
  
  return (
    <Box
      flexDirection="column"
      alignItems="center"
      justifyContent="center"
      minHeight={height}
    >
      {/* Top border */}
      <Box width={width} justifyContent="center">
        <Text color="#A69A64" dimColor>
          {'─'.repeat(width)}
        </Text>
      </Box>
      
      {/* Main content with side borders */}
      <Box flexDirection="row" height={height - 2}>
        <Text color="#A69A64" dimColor>│</Text>
        <Box
          flexDirection="column"
          alignItems="center"
          justifyContent="center"
          width={width - 2}
          paddingX={1}
        >
          {children}
        </Box>
        <Text color="#A69A64" dimColor>│</Text>
      </Box>
      
      {/* Bottom border */}
      <Box width={width} justifyContent="center">
        <Text color="#A69A64" dimColor>
          {'─'.repeat(width)}
        </Text>
      </Box>
    </Box>
  );
};

export default SquareContainer;