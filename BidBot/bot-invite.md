# Discord Bot Invitation Guide

## Your Bot Invite URL

Here's your ready-to-use bot invite link:

```
https://discord.com/api/oauth2/authorize?client_id=1402352397027639326&permissions=8&scope=bot%20applications.commands
```

**Click this link to invite your auction bot to any Discord server where you have Manage Server permissions.**

## What This URL Does

- **Permissions (8)** - Administrator access includes:
  - All server permissions (complete access)
  - Manage Channels, Roles, Messages
  - Send Messages, Embed Links, Reactions
  - Use Slash Commands
  - Read Message History
  - View Channels, Attach Files
  - And all other Discord permissions

## Steps to Invite Your Bot

1. **Get Your Client ID**:
   - Go to https://discord.com/developers/applications
   - Select your application
   - Copy the "Application ID" from the General Information tab

2. **Create Invite URL**:
   - Replace `YOUR_CLIENT_ID` in the URL above
   - Send this URL to server admins or use it yourself

3. **Authorize the Bot**:
   - Click the invite link
   - Select your Discord server
   - Confirm the permissions
   - Click "Authorize"

## After Inviting

Once your bot is in the server:

1. **Configure the bot**:
   ```
   /auction-setup
   ```

2. **Create auction panel**:
   ```
   /auction-panel
   ```

3. **Test with**:
   ```
   /auction-list
   ```

## Required Server Permissions

The person inviting the bot needs:
- **Manage Server** permission in the Discord server
- Ability to authorize bots with the requested permissions

## Troubleshooting

- **Bot appears offline**: Check Railway deployment status
- **Commands not working**: Wait a few minutes for slash commands to sync
- **"Error creating auction channel"**: Bot needs Administrator permissions in server settings
- **Permission errors**: Re-invite with the administrator permission URL above
- **Channel creation fails**: Check server boost level and channel limits