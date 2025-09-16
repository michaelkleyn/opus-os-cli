import React, { useState } from 'react';
import { Box, Text, useApp, useInput } from 'ink';
import BigText from 'ink-big-text';
import Gradient from 'ink-gradient';
import AgentPicker from './components/AgentPicker.jsx';
import Welcome from './components/Welcome.jsx';
import UserInfo from './components/UserInfo.jsx';
import Memory from './components/Memory.jsx';
import ModuleSelection from './components/ModuleSelection.jsx';
import DirectorySetup from './components/DirectorySetup.jsx';
import MenuBarSetup from './components/MenuBarSetup.jsx';
import ShellIntegration from './components/ShellIntegration.jsx';
import Installation from './components/Installation.jsx';
import Complete from './components/Complete.jsx';
import SquareContainer from './components/SquareContainer.jsx';

const App = () => {
  const [step, setStep] = useState('welcome');
  const [stepHistory, setStepHistory] = useState([]);
  const [selectedAgent, setSelectedAgent] = useState(null);
  const [userData, setUserData] = useState({
    name: '',
    role: '',
    linkedIn: '',
    twitter: ''
  });
  const [memoryData, setMemoryData] = useState({ memory: '' });
  const [selectedModules, setSelectedModules] = useState([]);
  const [installPath, setInstallPath] = useState('~/opus-os');
  const [shellIntegration, setShellIntegration] = useState(null);
  const { exit } = useApp();

  // Navigation function that tracks history
  const goToStep = (newStep) => {
    setStepHistory([...stepHistory, step]);
    setStep(newStep);
  };

  // Go back to previous step
  const goBack = () => {
    if (stepHistory.length > 0) {
      const newHistory = [...stepHistory];
      const previousStep = newHistory.pop();
      setStepHistory(newHistory);
      setStep(previousStep);
    }
  };

  // Handle ESC key for navigation
  useInput((input, key) => {
    if (key.escape && step !== 'welcome' && stepHistory.length > 0) {
      goBack();
    }
  });

  const handleWelcomeComplete = () => {
    goToStep('agent');
  };

  const handleAgentComplete = (agentData) => {
    setSelectedAgent(agentData);
    goToStep('userInfo');
  };

  const handleUserInfoComplete = (data) => {
    setUserData(data);
    goToStep('memory');
  };

  const handleMemoryComplete = (data) => {
    setMemoryData(data);
    goToStep('modules');
  };

  const handleModulesComplete = (modules) => {
    setSelectedModules(modules);
    goToStep('directory');
  };

  const handleDirectoryComplete = (path) => {
    setInstallPath(path);
    goToStep('shell');
  };

  const handleShellIntegrationComplete = (data) => {
    setShellIntegration(data);
    goToStep('menubar');
  };

  const handleMenuBarComplete = () => {
    goToStep('installation');
  };

  const handleInstallationComplete = () => {
    goToStep('complete');
  };

  const handleComplete = () => {
    exit();
  };

  return (
    <Box flexDirection="column" paddingTop={1} alignItems="center">
      <SquareContainer>
        {step === 'welcome' && (
          <Welcome onComplete={handleWelcomeComplete} />
        )}
        {step === 'agent' && (
          <AgentPicker onComplete={handleAgentComplete} />
        )}
        {step === 'userInfo' && (
          <UserInfo onComplete={handleUserInfoComplete} />
        )}
        {step === 'memory' && (
          <Memory onComplete={handleMemoryComplete} userData={userData} />
        )}
        {step === 'modules' && (
          <ModuleSelection onComplete={handleModulesComplete} />
        )}
        {step === 'directory' && (
          <DirectorySetup onComplete={handleDirectoryComplete} defaultPath={installPath} />
        )}
        {step === 'shell' && (
          <ShellIntegration
            onComplete={handleShellIntegrationComplete}
            installPath={installPath}
          />
        )}
        {step === 'menubar' && (
          <MenuBarSetup onComplete={handleMenuBarComplete} installPath={installPath} shellIntegration={shellIntegration} />
        )}
        {step === 'installation' && (
          <Installation 
            userData={userData}
            memoryData={memoryData}
            selectedAgent={selectedAgent}
            selectedModules={selectedModules}
            installPath={installPath}
            shellIntegration={shellIntegration}
            onComplete={handleInstallationComplete}
          />
        )}
        {step === 'complete' && (
          <Complete onComplete={handleComplete} installPath={installPath} shellIntegration={shellIntegration} />
        )}
      </SquareContainer>
    </Box>
  );
};

export default App;