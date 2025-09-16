# OPUS-OS CLI

Installation and setup wizard for [OPUS-OS](https://github.com/michaelkleyn/opus-os) - Your personal AI operating system.

## What is OPUS-OS?

OPUS-OS is a personal unified system that creates a home for your AI assistant on your local computer. It provides tools, memory, and context to help AI assistants like Claude work more effectively with your personal data and workflows.

## Installation

```bash
# Install the CLI globally
npm install -g opus-os-cli

# Run the setup wizard
opus-os init
```

## What the Setup Does

The interactive setup wizard will:

1. **Check for AI Agents** - Detects installed AI CLIs (Claude, Codex, Gemini)
2. **Collect Your Information** - Name, email, company (for personalization)
3. **Configure Modules** - Choose which features to enable:
   - Calendar & Reminders integration
   - iMessage monitoring
   - Memory persistence
   - Finance tracking
   - Project management
   - And more...

4. **Install OPUS-OS** - Clones and configures the system
5. **Set Up Shell Integration** - Optional auto-start with your AI tools

## After Installation

Once installed, OPUS-OS will be available at `~/opus-os` (or your chosen directory).

### Quick Commands

```bash
# Check status
opus-os status

# Start monitors
opus-os monitor

# Stop all services
opus-os stop
```

### Configuration Files

Your personal configuration is stored in:
- `~/opus-os/infra/core/config/user.json` - User information
- `~/opus-os/infra/core/config/contacts.json` - Contact settings
- `~/opus-os/infra/core/config/deployment.json` - Web deployment settings

## Requirements

- Node.js 20.0.0 or higher
- macOS (primary support)
- An AI CLI tool (Claude recommended)

## Module Options

### Core Modules
- **Calendar** - Apple Calendar integration
- **Reminders** - Apple Reminders integration
- **Memory** - Context persistence across sessions
- **Todos** - Task management
- **Projects** - Project documentation

### Optional Modules
- **Finances** - Financial tracking and analysis
- **Fitness** - Workout and nutrition logs
- **Journal** - Daily reflections
- **Ideas** - Creative sparks and research
- **Work** - Work-related files
- **Contacts** - Contact management

## Development

```bash
# Clone the repository
git clone https://github.com/michaelkleyn/opus-os-cli.git
cd opus-os-cli

# Install dependencies
npm install

# Run in development mode
npm run dev
```

## Support

- [OPUS-OS Documentation](https://github.com/michaelkleyn/opus-os)
- [Report Issues](https://github.com/michaelkleyn/opus-os-cli/issues)
- [Discord Community](https://discord.gg/opus-os) (coming soon)

## License

MIT © Michael Kleyn

---

Built with ❤️ for the AI-augmented future