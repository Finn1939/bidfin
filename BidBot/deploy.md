# Railway Deployment Guide

## Quick Deploy Steps

1. **Push to GitHub**: Ensure all files are committed and pushed to your GitHub repository

2. **Connect to Railway**:
   - Go to [Railway.app](https://railway.app)
   - Click "Start a New Project"
   - Select "Deploy from GitHub repo"
   - Choose your repository

3. **Set Environment Variables**:
   In Railway dashboard → Variables tab:
   ```
   DISCORD_TOKEN=your_bot_token_here
   CLIENT_ID=your_application_id_here
   ```

4. **Deploy**: Railway will automatically detect the Node.js app and deploy

## Bot Setup

### Getting Discord Credentials

1. **Discord Developer Portal**:
   - Go to https://discord.com/developers/applications
   - Click "New Application"
   - Give it a name (e.g., "Auction Bot")
   - Copy the **Application ID** (this is your CLIENT_ID)

2. **Create Bot**:
   - Go to "Bot" tab
   - Click "Add Bot"
   - Copy the **Token** (this is your DISCORD_TOKEN)
   - Enable these Privileged Gateway Intents:
     - Message Content Intent

3. **Bot Permissions**:
   The bot needs these permissions (permission integer: 268446800):
   - Manage Channels
   - Manage Roles  
   - Send Messages
   - Embed Links
   - Add Reactions
   - Use Slash Commands
   - Read Message History

### Invite Bot to Server

Use this URL (replace YOUR_CLIENT_ID):
```
https://discord.com/api/oauth2/authorize?client_id=YOUR_CLIENT_ID&permissions=268446800&scope=bot%20applications.commands
```

## Post-Deployment Setup

1. **Verify Bot is Online**: Check your Railway logs to see "Bot is ready!"

2. **Configure Server**:
   ```
   /auction-setup
   ```
   Set up roles and channels for your server

3. **Create Auction Panel**:
   ```
   /auction-panel
   ```
   Creates the main interface for users

## Health Check

- Railway will automatically monitor the health endpoint at `/`
- Check status at: `https://your-app.railway.app/status`

## Files Overview

- `index.js` - Main application entry point
- `bot.js` - Discord bot functionality
- `commands.js` - Slash command definitions
- `database.js` - SQLite database setup
- `railway.json` - Railway deployment config
- `Procfile` - Process definition for Railway