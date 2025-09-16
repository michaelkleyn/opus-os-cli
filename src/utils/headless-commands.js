/**
 * Generate headless Claude commands for memory processing
 */
export function generateMemoryProcessingCommand(agentType, opusPath, memoryFile) {
  // Only process if using Claude
  if (agentType !== 'claude-code' && agentType !== 'claude') {
    return null;
  }

  const prompt = `You are helping set up OPUS-OS for a new user.

Read the memory import file at ${memoryFile} and organize it into structured memory files.

Your task:
1. Read the memory import file
2. Analyze the content and identify categories
3. Create organized memory files in user-data/memories/ such as:
   - personal-info.md (basic info about the user)
   - interests.md (hobbies, preferences)
   - work.md (professional background)
   - relationships.md (important people)
   - experiences.md (significant events)
   - goals.md (aspirations and objectives)
   - etc.

4. Use clear headings and bullet points
5. Preserve all important details
6. Add dates where mentioned

Be thorough but organized. Create as many categorized files as needed.`;

  const command = `claude -p "${prompt}" --dangerously-skip-permissions`;

  return { command, prompt };
}