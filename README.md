# Discord Bot: Auto-Setup Server

A TypeScript Discord bot that automatically provisions server structure including roles, categories, channels, permissions, emojis, and webhooks. Features a `/setup` slash command that configures an existing server idempotently.

## Features

- 🎯 **Idempotent Setup**: Run `/setup` multiple times safely - won't create duplicates
- 🏗️ **Complete Server Structure**: Roles, categories, channels, permissions, webhooks
- ⚡ **Slash Commands**: Modern Discord slash command interface
- 🔧 **Configurable**: Easy-to-modify server scaffold configuration
- 🛡️ **Error Handling**: Graceful handling of permission issues and rate limits
- 📝 **Detailed Reporting**: Shows what was created, updated, or skipped

## Quick Start

### 1. Prerequisites

- Node.js LTS (≥ 20.x)
- A Discord Application with a Bot user
- Bot invited to your server with required permissions

### 2. Installation

```bash
# Clone or download this project
cd discord-server-setup

# Install dependencies
npm install

# Copy environment template
cp env.example .env

# Edit .env with your bot credentials
# DISCORD_TOKEN=your-bot-token
# DISCORD_CLIENT_ID=your-application-id
```

### 3. Bot Setup

1. Go to [Discord Developer Portal](https://discord.com/developers/applications)
2. Create a new application and bot
3. Copy the bot token and application ID to your `.env` file
4. Generate invite URL with these scopes and permissions:
   - **Scopes**: `bot`, `applications.commands`
   - **Permissions**: Manage Roles, Manage Channels, Manage Webhooks, View Channels, Send Messages, Manage Messages, Manage Emojis and Stickers

### 4. Deploy Commands

```bash
# Deploy slash commands
npm run deploy:cmds

# Start the bot
npm run dev
```

### 5. Use the Bot

In your Discord server, run:

```
/setup
```

The bot will create the server structure defined in `src/config/server.ts`.

## Project Structure

```
discord-server-setup/
├── src/
│   ├── commands/          # Slash command definitions
│   │   └── setup.ts
│   ├── config/            # Server configuration
│   │   └── server.ts
│   ├── lib/               # Core logic
│   │   └── setup.ts
│   ├── deploy-commands.ts # Command registration
│   └── index.ts          # Bot entrypoint
├── package.json
├── tsconfig.json
└── README.md
```

## Configuration

Edit `src/config/server.ts` to customize your server structure:

```typescript
export const SERVER_SCAFFOLD = {
  name: "Your Community",
  system: {
    defaultNotifications: "ONLY_MENTIONS",
    afkTimeout: 300,
  },
  roles: [
    {
      name: "Admin",
      color: 0xff4757,
      hoist: true,
      permissions: ["Administrator"],
    },
    // Add more roles...
  ],
  categories: [
    {
      name: "WELCOME",
      channels: [
        {
          name: "rules",
          type: "GUILD_TEXT",
          topic: "Read the rules!",
          slowmode: 0,
        },
        // Add more channels...
      ],
    },
    // Add more categories...
  ],
  webhooks: [{ channel: "announcements", name: "AnnounceBot" }],
  emojis: [
    // { name: "rocket", url: "https://example.com/rocket.png" }
  ],
};
```

## Available Scripts

- `npm run dev` - Start bot in development mode with auto-reload
- `npm run build` - Compile TypeScript to JavaScript
- `npm start` - Start the compiled bot
- `npm run deploy:cmds` - Register slash commands with Discord

## Bot Permissions

The bot requires these permissions:

- **Manage Roles** - Create and assign roles
- **Manage Channels** - Create categories and channels
- **Manage Webhooks** - Create webhooks for announcements
- **View Channels** - Access channel information
- **Send Messages** - Send command responses
- **Manage Messages** - Manage message content
- **Manage Emojis and Stickers** - Add custom emojis (optional)

## Gateway Intents

The bot uses these intents:

- `Guilds` - Basic guild information
- `GuildMembers` - Member role assignment
- `GuildEmojisAndStickers` - Emoji management

## Troubleshooting

### Slash Command Not Visible

- Ensure you ran `npm run deploy:cmds`
- Check that `DISCORD_CLIENT_ID` is correct
- Global commands can take up to 1 hour to appear

### Permission Errors

- Re-invite the bot with higher permissions
- Ensure the bot has a role higher than roles it's trying to manage
- Check that the bot has all required permissions

### Rate Limits

- The setup process makes many API calls
- If you hit rate limits, the bot will automatically retry with delays
- Consider running setup during off-peak hours for large servers

## Security Notes

- Keep your bot token secret - never commit `.env` files
- Use environment variables for all sensitive data
- Regularly rotate your bot token
- Review and audit the server structure before applying

## Extending the Bot

### Adding New Commands

1. Create a new file in `src/commands/`
2. Export `data` (SlashCommandBuilder) and `execute` function
3. Import and register in `src/index.ts`
4. Run `npm run deploy:cmds`

### Custom Server Structures

- Modify `src/config/server.ts` to match your needs
- The setup is idempotent - safe to run multiple times
- Use descriptive names for roles and channels

### Additional Features

- Welcome messages and member verification
- Automated moderation and logging
- Custom emoji management
- Server backup and restore

## License

MIT License - feel free to use and modify for your projects.

## Support

For issues and questions:

1. Check the troubleshooting section above
2. Review Discord.js documentation
3. Check bot permissions and intents
4. Ensure your Discord application is properly configured
