import React, { useState, useEffect } from 'react';
import { Box, Text } from 'ink';

// Sophisticated typing animation for Opus OS
export const TypewriterText = ({ text, speed = 50, onComplete }) => {
  const [displayedText, setDisplayedText] = useState('');
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    if (currentIndex < text.length) {
      const timer = setTimeout(() => {
        setDisplayedText(text.slice(0, currentIndex + 1));
        setCurrentIndex(currentIndex + 1);
      }, speed);
      return () => clearTimeout(timer);
    } else if (onComplete) {
      onComplete();
    }
  }, [currentIndex, text, speed, onComplete]);

  return <Text>{displayedText}</Text>;
};

// Elegant progress dots that fill in sequentially
export const ProgressDots = ({ total = 5, speed = 300, color = '#E2AE97' }) => {
  const [filled, setFilled] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setFilled(prev => (prev >= total ? 0 : prev + 1));
    }, speed);
    return () => clearInterval(timer);
  }, [total, speed]);

  const dots = Array.from({ length: total }, (_, i) => 
    i < filled ? '●' : '○'
  ).join(' ');

  return <Text color={color}>{dots}</Text>;
};

// Book page flip animation for that Whole Earth Catalog feel
export const PageFlip = ({ speed = 500 }) => {
  const [frame, setFrame] = useState(0);
  
  const frames = [
    '📖',
    '📄',
    '📃',
    '📄',
    '📖'
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setFrame(prev => (prev + 1) % frames.length);
    }, speed);
    return () => clearInterval(timer);
  }, [speed]);

  return <Text>{frames[frame]}</Text>;
};

// Subtle breathing animation for logos
export const BreathingText = ({ children, minOpacity = 0.5, speed = 2000 }) => {
  const [opacity, setOpacity] = useState(1);
  const [increasing, setIncreasing] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setOpacity(prev => {
        if (increasing && prev >= 1) {
          setIncreasing(false);
          return prev - 0.1;
        } else if (!increasing && prev <= minOpacity) {
          setIncreasing(true);
          return prev + 0.1;
        }
        return increasing ? prev + 0.1 : prev - 0.1;
      });
    }, speed / 10);
    return () => clearInterval(timer);
  }, [increasing, minOpacity, speed]);

  // Simulate opacity with color changes
  const colors = [
    '#CD6F47', // Full opacity
    '#D47D56',
    '#DB8B65',
    '#E29974',
    '#E5A583',
    '#E8B192',
    '#EBBDA1',
    '#EEC9B0',
    '#F0D5BF',
    '#F0E1CE'  // Low opacity
  ];

  const colorIndex = Math.floor((1 - opacity) * (colors.length - 1));

  return <Text color={colors[colorIndex]}>{children}</Text>;
};

// ASCII art animation that morphs between O and S
export const OpusMorph = ({ speed = 400 }) => {
  const [frame, setFrame] = useState(0);
  
  const frames = [
    'O',
    'Θ',
    '◉',
    '◎',
    '◯',
    '○',
    'o',
    's',
    'S'
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setFrame(prev => (prev + 1) % frames.length);
    }, speed);
    return () => clearInterval(timer);
  }, [speed]);

  return <Text>{frames[frame]}</Text>;
};

// Elegant loading bar with gradient effect
export const GradientLoadingBar = ({ progress = 0, width = 20 }) => {
  const filled = Math.floor((progress / 100) * width);
  const empty = width - filled;
  
  const gradientChars = ['░', '▒', '▓', '█'];
  
  let bar = '';
  for (let i = 0; i < filled; i++) {
    const charIndex = Math.min(3, Math.floor((i / filled) * 4));
    bar += gradientChars[charIndex];
  }
  bar += '░'.repeat(empty);
  
  return <Text color="#E2AE97">{bar}</Text>;
};

// Zen circle animation (very Whole Earth Catalog)
export const ZenCircle = ({ speed = 200 }) => {
  const [frame, setFrame] = useState(0);
  
  const frames = [
    '○',
    '◔',
    '◑',
    '◕',
    '●',
    '◕',
    '◑',
    '◔'
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setFrame(prev => (prev + 1) % frames.length);
    }, speed);
    return () => clearInterval(timer);
  }, [speed]);

  return <Text color="#CD6F47">{frames[frame]}</Text>;
};

// Minimalist spinner for refined look
export const MinimalSpinner = ({ speed = 100, color = '#DDD9C5' }) => {
  const [frame, setFrame] = useState(0);
  
  const frames = ['―', '\\', '|', '/'];

  useEffect(() => {
    const timer = setInterval(() => {
      setFrame(prev => (prev + 1) % frames.length);
    }, speed);
    return () => clearInterval(timer);
  }, [speed]);

  return <Text color={color}>{frames[frame]}</Text>;
};