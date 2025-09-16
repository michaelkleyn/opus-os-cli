import React, { useState, useEffect } from 'react';
import { Box, Text } from 'ink';

// Simple rotating animation
export const RotatingIcon = ({ speed = 100 }) => {
  const frames = ['◐', '◓', '◑', '◒'];
  const [frame, setFrame] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setFrame(prev => (prev + 1) % frames.length);
    }, speed);
    return () => clearInterval(timer);
  }, [speed]);

  return <Text>{frames[frame]}</Text>;
};

// Pulsing dot animation
export const PulsingDot = ({ speed = 200 }) => {
  const frames = ['·', '•', '●', '•'];
  const [frame, setFrame] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setFrame(prev => (prev + 1) % frames.length);
    }, speed);
    return () => clearInterval(timer);
  }, [speed]);

  return <Text>{frames[frame]}</Text>;
};

// Growing bar animation
export const GrowingBar = ({ speed = 150 }) => {
  const frames = ['▏', '▎', '▍', '▌', '▋', '▊', '▉', '█'];
  const [frame, setFrame] = useState(0);
  const [reverse, setReverse] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setFrame(prev => {
        if (!reverse && prev >= frames.length - 1) {
          setReverse(true);
          return prev - 1;
        } else if (reverse && prev <= 0) {
          setReverse(false);
          return prev + 1;
        }
        return reverse ? prev - 1 : prev + 1;
      });
    }, speed);
    return () => clearInterval(timer);
  }, [speed, reverse]);

  return <Text>{frames[frame]}</Text>;
};

// Clock animation
export const ClockIcon = ({ speed = 250 }) => {
  const frames = ['🕐', '🕑', '🕒', '🕓', '🕔', '🕕', '🕖', '🕗', '🕘', '🕙', '🕚', '🕛'];
  const [frame, setFrame] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setFrame(prev => (prev + 1) % frames.length);
    }, speed);
    return () => clearInterval(timer);
  }, [speed]);

  return <Text>{frames[frame]}</Text>;
};

// ASCII art animation (more complex)
export const WaveAnimation = ({ speed = 100 }) => {
  const [frame, setFrame] = useState(0);
  
  const waves = [
    '~°~°~°~',
    '°~°~°~°',
    '~°~°~°~',
    '°~°~°~°'
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setFrame(prev => (prev + 1) % waves.length);
    }, speed);
    return () => clearInterval(timer);
  }, [speed]);

  return <Text>{waves[frame]}</Text>;
};

// Custom Opus OS loading animation
export const OpusLoader = ({ speed = 200, color = '#CD6F47' }) => {
  const [frame, setFrame] = useState(0);
  
  const frames = [
    '[○    ]',
    '[●○   ]',
    '[●●○  ]',
    '[●●●○ ]',
    '[●●●●○]',
    '[●●●●●]',
    '[○●●●●]',
    '[ ○●●●]',
    '[  ○●●]',
    '[   ○●]',
    '[    ○]'
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setFrame(prev => (prev + 1) % frames.length);
    }, speed);
    return () => clearInterval(timer);
  }, [speed]);

  return <Text color={color}>{frames[frame]}</Text>;
};

// Elegant dots animation for Opus OS
export const ElegantDots = ({ speed = 400, color = '#E2AE97' }) => {
  const [frame, setFrame] = useState(0);
  
  const frames = [
    '·    ',
    '·•   ',
    '·•·  ',
    '·•·• ',
    '·•·•·',
    ' •·•·',
    '  ·•·',
    '   •·',
    '    ·'
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setFrame(prev => (prev + 1) % frames.length);
    }, speed);
    return () => clearInterval(timer);
  }, [speed]);

  return <Text color={color}>{frames[frame]}</Text>;
};

// Morphing shapes animation
export const MorphingShape = ({ speed = 300 }) => {
  const [frame, setFrame] = useState(0);
  
  const shapes = ['◯', '◉', '◎', '◉', '◯', '○', '◌', '○'];

  useEffect(() => {
    const timer = setInterval(() => {
      setFrame(prev => (prev + 1) % shapes.length);
    }, speed);
    return () => clearInterval(timer);
  }, [speed]);

  return <Text>{shapes[frame]}</Text>;
};

// Example usage component
export const AnimationDemo = () => {
  return (
    <Box flexDirection="column" gap={1}>
      <Box>
        <Text>Rotating: </Text>
        <RotatingIcon />
      </Box>
      <Box>
        <Text>Pulsing: </Text>
        <PulsingDot />
      </Box>
      <Box>
        <Text>Growing: </Text>
        <GrowingBar />
      </Box>
      <Box>
        <Text>Wave: </Text>
        <WaveAnimation />
      </Box>
      <Box>
        <Text>Opus Loader: </Text>
        <OpusLoader />
      </Box>
      <Box>
        <Text>Elegant Dots: </Text>
        <ElegantDots />
      </Box>
    </Box>
  );
};