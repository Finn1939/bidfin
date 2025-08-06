# Discord Auction Bot

A feature-rich Discord bot designed for managing auctions with ticket-based channels, manual winner selection, and comprehensive logging.

## Features

### 🎯 Core Auction System
- **Ticket Creation**: Users create auction tickets via interactive forms
- **Dynamic Channels**: Automatic auction channel creation with proper permissions
- **Role Management**: Separate permissions for @bidders, admins, and viewers
- **Customizable Timers**: Flexible auction duration (default 10 minutes)
- **Manual Winner Selection**: Admins choose winners from bid list
- **Private Transactions**: Dedicated channels for winner-admin communication

### 🛠️ Admin Controls
- **Auction Management**: Start, stop, restart auctions
- **Winner Selection**: Choose from dropdown list of all bidders
- **Channel Controls**: Automatic permission management during auction phases
- **Comprehensive Logging**: Track all auction activities

### 📊 Advanced Features
- **Bid Tracking**: Automatic bid recording with reactions
- **Status Management**: Real-time auction status updates
- **Health Monitoring**: Built-in health checks for Railway deployment
- **Database Persistence**: SQLite database for reliable data storage

## Setup Instructions

### 1. Discord Bot Setup
1. Go to [Discord Developer Portal](https://discord.com/developers/applications)
2. Create a new application and bot
3. Copy the **Bot Token** and **Application ID**
4. Enable the following bot permissions:
   - Manage Channels
   - Manage Roles
   - Send Messages
   - Embed Links
   - Add Reactions
   - Use Slash Commands
   - Read Message History

### 2. Bot Invite URL
Use this URL template to invite your bot (replace CLIENT_ID):
```
https://discord.com/api/oauth2/authorize?client_id=CLIENT_ID&permissions=268446800&scope=bot%20applications.commands
```

### 3. Railway Deployment

#### Environment Variables
Set these in Railway:
- `DISCORD_TOKEN`: Your bot token
- `CLIENT_ID`: Your application ID

#### Deployment
1. Connect your GitHub repository to Railway
2. Set the environment variables
3. Deploy - Railway will automatically detect and build the Node.js app

### 4. Server Configuration
Run these commands in your Discord server:

```
/auction-setup
```
Configure roles and channels:
- **Admin Role**: Role that can manage auctions
- **Bidder Role**: Role that can participate in auctions  
- **Log Channel**: Channel for auction logs
- **Auction Category**: Category for auction channels
- **Transaction Category**: Category for private transaction channels

```
/auction-panel
```
Creates the main auction panel where users can start auctions.

## Usage Guide

### For Users
1. Click "Create Auction" on the auction panel
2. Fill out the auction form with item details
3. Wait for admin to start the auction
4. Bidders can chat and place bids when active

### For Admins
1. **Start Auction**: Click "Start Auction" to begin bidding
2. **End Auction**: Click "End Auction" or wait for timer
3. **Select Winner**: Choose winner from dropdown list
4. **Restart**: Reset auction to pending state

### Bidding
- Only users with @bidders role can bid during active auctions
- Place bids by typing amounts in auction channels
- Bot automatically tracks all bids with ✅ reactions

## Commands

| Command | Description | Permissions |
|---------|-------------|-------------|
| `/auction-setup` | Configure bot settings | Administrator |
| `/auction-panel` | Create auction panel | Manage Channels |
| `/auction-list` | List active auctions | Everyone |
| `/auction-logs` | View recent logs | Manage Messages |
| `/create-auction` | Manual auction creation | Manage Channels |

## Database Schema

### Tables
- **auctions**: Core auction data and status
- **bids**: Individual bid records  
- **logs**: Action logging and audit trail
- **guild_settings**: Server-specific configuration

## Technical Details

### Architecture
- **Node.js** with **discord.js** v14
- **SQLite** database with **better-sqlite3**
- **Express.js** server for health checks
- **Railway** optimized deployment

### Permissions System
- **Public**: View channels, add reactions
- **Bidders**: Send messages during active auctions
- **Admins**: Full auction management control

### Channel Lifecycle
1. **Creation**: Auction channel with restricted permissions
2. **Active**: Bidders can send messages
3. **Ended**: Messages disabled, winner selection available
4. **Transaction**: Private channel for winner and admin

## Logging System

All actions are automatically logged:
- Auction creation, start, end events
- Bid placements and amounts  
- Winner selections and transactions
- System events and errors

View logs with `/auction-logs` command.

## Support

The bot includes built-in health monitoring and error handling:
- Health check endpoint at `/`
- Status monitoring at `/status`
- Graceful shutdown handling
- Comprehensive error logging

## License

ISC License - Feel free to modify and distribute.