require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const client = require('./bot');
const { commands, handleSlashCommand } = require('./commands');

// Express server for health checks and Railway compatibility
const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Health check endpoint
app.get('/', (req, res) => {
  res.json({
    status: 'OK',
    message: 'Discord Auction Bot is running',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
    bot_status: client.isReady() ? 'Connected' : 'Disconnected'
  });
});

// Bot status endpoint
app.get('/status', (req, res) => {
  res.json({
    bot: {
      ready: client.isReady(),
      user: client.user ? {
        id: client.user.id,
        username: client.user.username,
        discriminator: client.user.discriminator
      } : null,
      guilds: client.guilds.cache.size,
      uptime: client.uptime
    },
    server: {
      uptime: process.uptime(),
      memory: process.memoryUsage(),
      version: process.version
    }
  });
});

// Dashboard API routes
const dashboardRoutes = require('./server/routes.js');
app.use('/api', dashboardRoutes);

// Serve static files for dashboard (when built)
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, 'client/dist')));
  
  app.get('/dashboard', (req, res) => {
    res.sendFile(path.join(__dirname, 'client/dist/index.html'));
  });
}

// Dashboard development route - catch all dashboard routes
app.get('/dashboard', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Auction Bot Dashboard</title>
      </head>
      <body>
        <div id="root"></div>
        <p>Dashboard is under development. API routes are available at /api/*</p>
        <div>
          <h3>Available API Endpoints:</h3>
          <ul>
            <li>GET /api/dashboard-configs/:guildId</li>
            <li>GET /api/embed-templates/:guildId</li>
            <li>GET /api/role-configs/:guildId</li>
            <li>GET /api/guild-settings/:guildId</li>
            <li>GET /api/auctions/:guildId</li>
            <li>GET /api/active-auctions/:guildId</li>
          </ul>
        </div>
      </body>
    </html>
  `);
});

// Start Express server
app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Express server running on port ${PORT}`);
  console.log(`📊 Dashboard available at http://localhost:${PORT}/dashboard`);
});

// Register slash commands
async function registerCommands() {
  try {
    console.log('🔄 Registering slash commands...');
    
    // Get application commands
    const rest = require('@discordjs/rest');
    const { Routes } = require('discord-api-types/v9');
    
    const discordRest = new rest.REST({ version: '9' }).setToken(process.env.DISCORD_TOKEN);
    
    await discordRest.put(
      Routes.applicationCommands(process.env.CLIENT_ID),
      { body: commands }
    );
    
    console.log('✅ Successfully registered application commands globally');
  } catch (error) {
    console.error('❌ Error registering commands:', error);
  }
}

// Bot event handlers
client.once('ready', async () => {
  console.log(`✅ Logged in as ${client.user.tag}!`);
  console.log(`🔗 Bot is in ${client.guilds.cache.size} servers`);
  
  // Register commands when bot is ready
  await registerCommands();
  
  // Set bot activity
  client.user.setActivity('🏛️ Auction House', { type: 'WATCHING' });
});

// Handle slash commands
client.on('interactionCreate', async (interaction) => {
  if (interaction.isChatInputCommand()) {
    await handleSlashCommand(interaction);
  }
});

// Error handling
client.on('error', console.error);
client.on('warn', console.warn);

process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error);
  process.exit(1);
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('🔄 Received SIGINT, shutting down gracefully...');
  client.destroy();
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('🔄 Received SIGTERM, shutting down gracefully...');
  client.destroy();
  process.exit(0);
});

// Start the bot (optional - can run dashboard without Discord bot)
if (process.env.DISCORD_TOKEN && process.env.CLIENT_ID) {
  client.login(process.env.DISCORD_TOKEN);
  console.log('🤖 Starting Discord bot...');
} else {
  console.log('⚠️ Discord credentials not found. Running in dashboard-only mode.');
  console.log('💡 Set DISCORD_TOKEN and CLIENT_ID environment variables to enable the Discord bot.');
}