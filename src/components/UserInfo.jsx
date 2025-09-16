import React, { useState, useEffect } from 'react';
import { Box, Text, useInput } from 'ink';
import TextInput from 'ink-text-input';

const UserInfo = ({ onComplete }) => {
  const [currentField, setCurrentField] = useState(0);
  const [showContent, setShowContent] = useState(false);
  const [validationError, setValidationError] = useState('');
  const [animationFrame, setAnimationFrame] = useState(0);
  const [userData, setUserData] = useState({
    name: '',
    email: '',
    phone: '',
    company: '',
    role: '',
    linkedIn: '',
    twitter: ''
  });

  const fields = [
    { key: 'name', label: 'Your Name', placeholder: 'John Doe', required: true },
    { key: 'email', label: 'Email', placeholder: 'john@example.com', required: true, isEmail: true },
    { key: 'phone', label: 'Phone Number', placeholder: '+1234567890', required: false, isPhone: true },
    { key: 'company', label: 'Company', placeholder: 'Acme Corp', required: false },
    { key: 'role', label: 'Your Role', placeholder: 'Full-Stack Developer', required: true },
    { key: 'linkedIn', label: 'LinkedIn URL', placeholder: 'https://linkedin.com/in/username', optional: true, isUrl: true },
    { key: 'twitter', label: 'Twitter/X URL', placeholder: 'https://x.com/username', optional: true, isUrl: true }
  ];

  const validateField = (field, value) => {
    if (field.required && (!value || value.trim() === '')) {
      return `${field.label} is required`;
    }
    
    if (field.isEmail && value && value.trim() !== '') {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(value)) {
        return 'Please enter a valid email address';
      }
    }

    if (field.isPhone && value && value.trim() !== '') {
      const phoneRegex = /^\+?[1-9]\d{1,14}$/;
      if (!phoneRegex.test(value.replace(/[\s()-]/g, ''))) {
        return 'Please enter a valid phone number';
      }
    }

    if (field.isUrl && value && value.trim() !== '') {
      try {
        new URL(value);
        if (field.key === 'linkedIn' && !value.includes('linkedin.com')) {
          return 'Please enter a valid LinkedIn URL';
        }
        if (field.key === 'twitter' && !value.includes('twitter.com') && !value.includes('x.com')) {
          return 'Please enter a valid Twitter/X URL';
        }
      } catch {
        return 'Please enter a valid URL';
      }
    }
    
    return '';
  };


  // Bullseye animation patterns
  const bullseyePatterns = ['·', '•', '◦', '○', '◉', '◎'];

  // Gentle fade-in and animation
  useEffect(() => {
    setTimeout(() => setShowContent(true), 100);
    
    // Animate the bullseyes
    const interval = setInterval(() => {
      setAnimationFrame(prev => (prev + 1) % bullseyePatterns.length);
    }, 300);
    
    return () => clearInterval(interval);
  }, []);

  useInput((input, key) => {
    if (key.tab && !key.shift) {
      // Forward tab - cycle through fields
      setValidationError('');
      setCurrentField((currentField + 1) % fields.length);
    } else if (key.shift && key.tab) {
      // Shift+tab - cycle backwards through fields
      setValidationError('');
      setCurrentField(currentField === 0 ? fields.length - 1 : currentField - 1);
    } else if (key.return) {
      const currentFieldData = fields[currentField];
      const error = validateField(currentFieldData, userData[currentFieldData.key]);
      
      if (error) {
        setValidationError(error);
      } else {
        setValidationError('');
        if (currentField < fields.length - 1) {
          setCurrentField(currentField + 1);
        } else {
          // Validate all required fields before completing
          const requiredFields = fields.filter(f => f.required);
          const allValid = requiredFields.every(field => {
            const value = userData[field.key];
            return value && value.trim() !== '';
          });
          
          if (allValid) {
            onComplete(userData);
          } else {
            setValidationError('Please fill in all required fields');
          }
        }
      }
    }
  });

  const handleChange = (value) => {
    setUserData({
      ...userData,
      [fields[currentField].key]: value
    });
  };

  if (!showContent) return null;

  return (
    <Box flexDirection="column" paddingY={2} alignItems="center">
      {/* Elegant header with warm colors */}
      <Box marginBottom={3} flexDirection="column" alignItems="center">
        <Box>
          <Text color="#A69A64"> {bullseyePatterns[animationFrame]} </Text>
          <Text color="#CD6F47" bold>Personal Information</Text>
          <Text color="#A69A64"> {bullseyePatterns[animationFrame]} </Text>
        </Box>
        <Box marginTop={1}>
          <Text color="#DDD9C5" italic>
            Let's get to know you better
          </Text>
        </Box>
      </Box>

      {/* Centered form container */}
      <Box width={60} flexDirection="column">
        {/* Form fields with refined styling */}
        <Box flexDirection="column" marginBottom={2}>
          {fields.map((field, index) => (
            <Box key={field.key} marginBottom={2}>
              <Box flexDirection="column">
                <Box marginBottom={1}>
                  <Text color={index === currentField ? '#E2AE97' : '#DDD9C5'}>
                    {field.label}
                    {field.optional && <Text color="#A69A64" italic> (optional)</Text>}
                  </Text>
                </Box>
                <Box paddingLeft={2}>
                  {index === currentField ? (
                    <Box>
                      <Text color="#CD6F47">▸ </Text>
                      <TextInput
                        value={userData[field.key]}
                        onChange={handleChange}
                        placeholder={field.placeholder}
                      />
                    </Box>
                  ) : (
                    <Box>
                      <Text color="#A69A64">  </Text>
                      <Text color={userData[field.key] ? '#F0EEE5' : '#A69A64'}>
                        {userData[field.key] || field.placeholder}
                      </Text>
                    </Box>
                  )}
                </Box>
              </Box>
            </Box>
          ))}
        </Box>

        {/* Validation error */}
        {validationError && (
          <Box marginBottom={2} paddingLeft={2}>
            <Text color="#E29974">⚠ {validationError}</Text>
          </Box>
        )}
      </Box>

      {/* Refined navigation hints */}
      <Box flexDirection="column" alignItems="center" marginTop={2}>
        <Text color="#CBC4A4">━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━</Text>
        <Box marginTop={1}>
          <Text color="#DDD9C5">
            <Text italic>Tab</Text> to navigate • <Text italic>Enter</Text> to continue • <Text italic>ESC</Text> to go back
            {currentField === fields.length - 1 && userData.name && userData.role && (
              <Text color="#E2AE97"> ✓</Text>
            )}
          </Text>
        </Box>
      </Box>
    </Box>
  );
};

export default UserInfo;