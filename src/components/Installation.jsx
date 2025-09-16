import React, { useState, useEffect } from 'react';
import { Box, Text } from 'ink';
import Spinner from 'ink-spinner';
import { setupOpusOS } from '../utils/installer.js';
import { generateMemoryProcessingCommand } from '../utils/headless-commands.js';
import { executeCommand } from '../utils/stream-processor.js';
import { execSync } from 'child_process';
import path from 'path';
import os from 'os';

const Installation = ({ userData, memoryData, selectedAgent, selectedModules, installPath, shellIntegration, onComplete }) => {
  const [currentTask, setCurrentTask] = useState('');
  const [completedTasks, setCompletedTasks] = useState([]);
  const [error, setError] = useState(null);
  const [isComplete, setIsComplete] = useState(false);
  const [progress, setProgress] = useState(0);
  const [memoryProcessingStatus, setMemoryProcessingStatus] = useState('');
  const [agentProgress, setAgentProgress] = useState(0); // 0-100 for agent's portion
  const [createdFiles, setCreatedFiles] = useState([]); // Track created memory files
  const [visibleTaskCount, setVisibleTaskCount] = useState(0); // For smooth task appearance

  // Animate task list appearance
  useEffect(() => {
    if (completedTasks.length > visibleTaskCount) {
      const timer = setTimeout(() => {
        setVisibleTaskCount(prev => Math.min(prev + 1, completedTasks.length));
      }, 600); // 600ms delay between tasks
      return () => clearTimeout(timer);
    }
  }, [completedTasks.length, visibleTaskCount]);

  useEffect(() => {
    const install = async () => {
      try {
        // Calculate total tasks including memory processing if needed
        const hasMemory = memoryData?.memory && memoryData.memory.trim() !== '';
        // Base tasks: base dir, core dirs, CLAUDE.md, tools, cleanup = 5
        // Plus one task per module
        // Plus memory processing if needed
        const baseTasks = 5;
        const moduleTasks = selectedModules.length;
        const memoryTask = (hasMemory && selectedModules.includes('memory')) ? 1 : 0;
        const totalTasks = baseTasks + moduleTasks + memoryTask;
        let completed = 0;
        
        console.error(`[DEBUG] Total tasks calculated: ${totalTasks} (base: ${baseTasks}, modules: ${moduleTasks}, memory: ${memoryTask})`);
        
        // Progress allocation: 
        // - 0-65%: Setup tasks
        // - 65-95%: Agent processing (if memory exists)
        // - 95-100%: Finalization
        const hasMemoryProcessing = hasMemory && selectedModules.includes('memory');
        const setupProgressRatio = hasMemoryProcessing ? 0.65 : 1.0;
        
        // Calculate actual setup tasks (excluding memory task)
        const setupTaskCount = baseTasks + moduleTasks;
        
        await setupOpusOS({
          userData,
          memoryData,
          selectedAgent,
          selectedModules,
          installPath,
          shellIntegration,
          onProgress: (task, isCompleted) => {
            setCurrentTask(task);
            if (isCompleted) {
              completed++;
              setCompletedTasks(prev => [...prev, task]);
              // Scale progress to the setup portion
              const setupProgress = (completed / setupTaskCount) * setupProgressRatio * 100;
              setProgress(Math.round(setupProgress));
            }
          }
        });

        // Process memory if provided
        if (hasMemory && selectedModules.includes('memory')) {
          setCurrentTask(`Processing memories with ${selectedAgent.agent}...`);
          
          // Add to completed tasks to show we're attempting memory processing
          setCompletedTasks(prev => [...prev, `⏳ Starting memory processing...`]);
          
          try {
            // Get the memory import file path
            const expandedPath = installPath.startsWith('~') 
              ? path.join(os.homedir(), installPath.slice(1))
              : installPath;
            const memoryImportPath = path.join(expandedPath, 'data/memories/memory-import-*.md');
            
            // Log to stderr so it shows outside of Ink
            console.error(`[DEBUG] Looking for memory files at: ${memoryImportPath}`);
            
            // Get the actual file (there should be only one)
            const files = execSync(`ls ${memoryImportPath} 2>/dev/null || echo ""`, { encoding: 'utf8' }).trim();
            console.error(`[DEBUG] Found files: ${files || 'none'}`);
            
            if (files) {
              const memoryFile = files.split('\n')[0]; // Get first file if multiple
              console.error(`[DEBUG] Selected agent:`, JSON.stringify(selectedAgent));
              console.error(`[DEBUG] Agent value: ${selectedAgent.agent}`);
              console.error(`[DEBUG] Memory file: ${memoryFile}`);
              const commandInfo = generateMemoryProcessingCommand(selectedAgent.agent, expandedPath, memoryFile);
              console.error(`[DEBUG] Command info:`, commandInfo);
              
              if (commandInfo) {
                console.error(`[DEBUG] Command to execute: ${commandInfo.command}`);
                
                // Check if claude command exists and test it
                try {
                  const claudePath = execSync('which claude', { encoding: 'utf8' }).trim();
                  console.error(`[DEBUG] Claude command found at: ${claudePath}`);
                  
                  // Try a simple test command
                  const testResult = execSync('claude --version', { encoding: 'utf8' }).trim();
                  console.error(`[DEBUG] Claude version: ${testResult}`);
                } catch (e) {
                  console.error(`[ERROR] Claude command not found or not working`);
                  console.error(`[ERROR] Error: ${e.message}`);
                  console.error(`[ERROR] PATH: ${process.env.PATH}`);
                }
                
                setCompletedTasks(prev => [...prev, `📝 Executing Claude command...`]);
                
                try {
                  // Execute the headless command with streaming
                  setCurrentTask(`Processing memories with ${selectedAgent.agent}...`);
                  
                  // Track if we get any updates from Claude
                  let hasReceivedUpdates = false;
                  
                  // Track created files count
                  let filesCreated = 0;
                  
                  // Initial status
                  setMemoryProcessingStatus('🤖 Starting Claude...');
                  
                  // Estimate processing time based on memory size
                  const memoryLines = (memoryData.memory.match(/\n/g) || []).length + 1;
                  // More accurate estimation based on real-world data:
                  // 324 lines took 228 seconds = 0.7 seconds per line
                  const secondsPerLine = 0.7;
                  const baseTime = 30; // Base time for setup
                  const estimatedDuration = Math.max(60, baseTime + (memoryLines * secondsPerLine));
                  
                  console.error(`[DEBUG] Memory lines: ${memoryLines}`);
                  console.error(`[DEBUG] Estimated processing duration: ${estimatedDuration} seconds (${(estimatedDuration / 60).toFixed(1)} minutes)`);
                  
                  // Start at 25% (after setup)
                  setProgress(25);
                  
                  // Calculate progress increment to reach 90% over estimated duration
                  const targetProgress = 90;
                  const progressRange = targetProgress - 25;
                  const updateInterval = 500; // Update every 500ms
                  const totalUpdates = (estimatedDuration * 1000) / updateInterval;
                  const progressIncrement = progressRange / totalUpdates;
                  
                  // Status messages that progress through phases
                  const statusPhases = [
                    { start: 0, end: 20, messages: ['📖 Reading memory file...', '📖 Analyzing content...', '📖 Understanding context...'] },
                    { start: 20, end: 40, messages: ['🤔 Identifying categories...', '🤔 Finding patterns...', '🤔 Organizing themes...'] },
                    { start: 40, end: 60, messages: ['📝 Planning file structure...', '📝 Categorizing memories...', '📝 Preparing content...'] },
                    { start: 60, end: 80, messages: ['✍️ Writing personal-info.md...', '✍️ Writing interests.md...', '✍️ Writing experiences.md...'] },
                    { start: 80, end: 100, messages: ['🔧 Finalizing organization...', '🔧 Completing memory structure...', '🔧 Finishing up...'] }
                  ];
                  
                  let messageIndex = 0;
                  let lastPhase = 0;
                  let statusInterval = null; // Declare here so it's in scope
                  
                  // Smooth progress over estimated duration
                  const progressInterval = setInterval(() => {
                    setProgress(prev => {
                      const newProgress = Math.round(Math.min(prev + progressIncrement, targetProgress));
                      
                      // Update status message based on progress
                      const progressPercent = ((newProgress - 25) / progressRange) * 100;
                      const currentPhase = statusPhases.find(phase => 
                        progressPercent >= phase.start && progressPercent < phase.end
                      );
                      
                      if (currentPhase && currentPhase !== lastPhase) {
                        lastPhase = currentPhase;
                        messageIndex = 0;
                      }
                      
                      if (currentPhase && Math.random() < 0.3) { // 30% chance to update message
                        const messages = currentPhase.messages;
                        setMemoryProcessingStatus(messages[messageIndex % messages.length]);
                        messageIndex++;
                      }
                      
                      return newProgress;
                    });
                  }, updateInterval);
                  
                  try {
                    console.error('[DEBUG] Executing memory processing command...');
                    
                    // Now using worker thread, so UI won't freeze
                    const result = await executeCommand(
                      commandInfo.command, 
                      { cwd: expandedPath },
                      (update) => {
                        if (update.type === 'status') {
                          setMemoryProcessingStatus(update.message);
                        } else if (update.type === 'file-created') {
                          console.error('[DEBUG] File created:', update.filename);
                          
                          filesCreated++;
                          
                          // Show file creation message
                          setMemoryProcessingStatus(`✨ Created ${update.filename}.md`);
                          setCreatedFiles(prev => [...prev, update.filename]);
                          
                          // Add to completed tasks
                          setCompletedTasks(prev => [...prev, `📄 ${update.filename}.md created`]);
                          
                          // Small progress bump for each file
                          setProgress(prev => Math.round(Math.min(prev + 2, 90)));
                        } else if (update.type === 'claude-content') {
                          // Show Claude's actual messages
                          const msg = update.message.substring(0, 60) + (update.message.length > 60 ? '...' : '');
                          setMemoryProcessingStatus(`💭 ${msg}`);
                        } else if (update.type === 'claude-tool-use') {
                          // Show tool usage
                          const toolMessages = {
                            'Read': '📖 Reading memory file...',
                            'Write': '✍️ Writing organized memories...',
                            'MultiEdit': '📝 Creating memory categories...',
                            'LS': '📂 Checking directory structure...',
                            'Bash': '⚡ Executing commands...'
                          };
                          setMemoryProcessingStatus(toolMessages[update.tool] || `🔧 Using ${update.tool}...`);
                        } else if (update.type === 'output') {
                          console.error('[DEBUG] Got output from Claude');
                          // Clear the progress interval since Claude is done
                          clearInterval(progressInterval);
                        }
                      }
                    );
                    
                    console.error('[DEBUG] Claude finished processing');
                    
                    // Immediately update UI after Claude finishes
                    setProgress(95);
                    setMemoryProcessingStatus('✅ Memory processing complete!');
                    
                    // Summary of what was created
                    setCompletedTasks(prev => [...prev, `✅ Claude organized your memories into categories`]);
                    
                    // Check what files were created after the fact
                    try {
                      const createdFiles = execSync(`find ${expandedPath}/data/memories -name "*.md" -newer ${memoryFile} | head -10`, { encoding: 'utf8' }).trim();
                      if (createdFiles) {
                        const fileList = createdFiles.split('\n').filter(f => f);
                        const fileCount = fileList.length;
                        if (fileCount > 0) {
                          setCompletedTasks(prev => [...prev, `📁 Created ${fileCount} organized memory files`]);
                        }
                      }
                    } catch (e) {
                      // Ignore errors in file checking
                    }
                    
                  } catch (error) {
                    console.error('[DEBUG] Memory processing failed:', error.message);
                    setCompletedTasks(prev => [...prev, `⚠️ Memory processing failed - saved for manual review`]);
                    setProgress(95);
                  } finally {
                    clearInterval(statusInterval);
                    clearInterval(progressInterval);
                  }
                  
                  // Clear the status message after a brief moment
                  setTimeout(() => {
                    setMemoryProcessingStatus('');
                  }, 2000);
                } catch (error) {
                  // If headless processing fails, just log it - the file is still saved
                  console.error('[ERROR] Memory processing failed:', error.message);
                  console.error('[ERROR] Full error:', error);
                  
                  if (error.message.includes('timeout')) {
                    setCompletedTasks(prev => [...prev, `⏱️ Memory processing timed out - file saved for manual processing`]);
                  } else {
                    setCompletedTasks(prev => [...prev, `✓ Saved memory import (manual processing needed)`]);
                  }
                }
              } else {
                console.error(`[DEBUG] No command info generated for agent: ${selectedAgent.agent}`);
                setCompletedTasks(prev => [...prev, `✓ Saved memory import for ${selectedAgent.agent}`]);
              }
            } else {
              // No files found
              console.error('[DEBUG] No memory files found');
              setCompletedTasks(prev => [...prev, `⚠️ No memory file found to process`]);
            }
          } catch (error) {
            // Non-fatal - memory file is still saved
            console.error('[ERROR] Memory processing outer error:', error.message);
            console.error('[ERROR] Stack trace:', error.stack);
            setCompletedTasks(prev => [...prev, `✓ Saved memory import`]);
          }
          
          // Set to 95% after memory processing attempt
          setProgress(95);
          
          // Add a small delay before final completion
          await new Promise(resolve => setTimeout(resolve, 500));
        }

        // Final progress bump to 100%
        setProgress(100);
        
        // Small delay to show 100% before completion
        await new Promise(resolve => setTimeout(resolve, 300));
        
        setIsComplete(true);
        setTimeout(onComplete, 2000);
      } catch (err) {
        setError(err.message);
      }
    };

    install();
  }, []);

  if (error) {
    return (
      <Box flexDirection="column" paddingY={2} paddingX={4}>
        <Box marginBottom={2} flexDirection="column" alignItems="center">
          <Text color="#CD6F47" bold>Installation Error</Text>
        </Box>
        <Box flexDirection="column">
          <Text color="#E2AE97">{error}</Text>
          <Box marginTop={2}>
            <Text color="#DDD9C5" italic>Please check the error and try again.</Text>
          </Box>
        </Box>
      </Box>
    );
  }

  return (
    <Box flexDirection="column" paddingY={2} paddingX={4}>
      {/* Header */}
      <Box marginBottom={3} flexDirection="column" alignItems="center">
        <Text color="#CD6F47" bold>Installing Opus OS</Text>
        <Box marginTop={1}>
          <Text color="#DDD9C5" italic>
            Setting up your AI assistant's home
          </Text>
        </Box>
      </Box>

      {/* Progress indicator */}
      <Box marginBottom={2} flexDirection="column" alignItems="center">
        <Box width={40}>
          <Box width={`${progress}%`}>
            <Text color="#E2AE97">{'━'.repeat(Math.floor(progress * 0.4))}</Text>
          </Box>
        </Box>
        <Box marginTop={1} flexDirection="row" gap={2}>
          <Text color="#A69A64">{progress}% complete</Text>
          {/* Show agent status when in the 65-95% range */}
          {progress >= 65 && progress < 95 && memoryProcessingStatus && (
            <Text color="#CBC4A4" italic>• {memoryProcessingStatus}</Text>
          )}
        </Box>
      </Box>

      {/* Task list */}
      <Box flexDirection="column" marginBottom={2}>
        {completedTasks.slice(0, visibleTaskCount).map((task, index) => (
          <Box key={index} marginBottom={1}>
            <Text color="#A69A64">◦ </Text>
            <Text color="#DDD9C5">{task}</Text>
          </Box>
        ))}
      </Box>

      {/* Current task */}
      {!isComplete && currentTask && (
        <Box flexDirection="column">
          <Box>
            <Text color="#CD6F47">
              <Spinner type="dots" /> 
            </Text>
            <Text color="#F0EEE5" italic> {currentTask}</Text>
          </Box>
          {memoryProcessingStatus && (
            <Box marginLeft={4} marginTop={1}>
              <Text color="#A69A64">→ {memoryProcessingStatus}</Text>
            </Box>
          )}
        </Box>
      )}

      {/* Completion message */}
      {isComplete && (
        <Box marginTop={2} flexDirection="column" alignItems="center">
          <Text color="#CBC4A4">━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━</Text>
          <Box marginTop={1}>
            <Text color="#E2AE97" bold>Installation complete!</Text>
          </Box>
        </Box>
      )}
    </Box>
  );
};

export default Installation;