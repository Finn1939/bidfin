const { Client, GatewayIntentBits, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, ModalBuilder, TextInputBuilder, TextInputStyle, PermissionFlagsBits, ChannelType, StringSelectMenuBuilder } = require('discord.js');
const { db_helpers } = require('./database');
const { handleSlashCommand } = require('./commands');
const { SecurityValidation } = require('./security');
require('dotenv').config();

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMessageReactions,
    GatewayIntentBits.GuildMembers
  ]
});

// Store active timers
const activeTimers = new Map();

// Utility function to log actions
function logAction(guildId, action, details, userId = null, auctionId = null) {
  try {
    db_helpers.addLog.run(guildId, action, details, userId, auctionId);
  } catch (error) {
    console.error('Error logging action:', error);
  }
}

// Create auction embed
function createAuctionEmbed(auction, status = 'pending') {
  const statusConfig = {
    pending: { text: 'P E N D I N G', emoji: '⏳', color: '#FF6B35' },
    active: { text: 'L I V E   A U C T I O N', emoji: '🔥', color: '#FF0000' },
    ended: { text: 'C O M P L E T E D', emoji: '✅', color: '#00FF00' }
  };

  const config = statusConfig[status];
  
  const embed = new EmbedBuilder()
    .setTitle(`**${auction.item_name.toUpperCase()}**`)
    .setDescription(`
${auction.description || 'Premium auction item available for bidding'}


`)
    .addFields(
      { 
        name: '**S T A R T I N G   P R I C E**', 
        value: `**${auction.starting_price || 'See auction details'}**`, 
        inline: true 
      },
      { 
        name: '**D U R A T I O N**', 
        value: `**${auction.duration_minutes} minutes**`, 
        inline: true 
      },
      { 
        name: '**S T A T U S**', 
        value: `${config.emoji} **${config.text}**`, 
        inline: true 
      }
    )
    .setFooter({ 
      text: `ID: ${auction.id} • Winner selected by auction creator` 
    })
    .setColor(config.color)
    .setTimestamp();

  return embed;
}

// Create setup embed for admins
function createSetupEmbed() {
  return new EmbedBuilder()
    .setTitle('**A U C T I O N   C O M M A N D   C E N T E R**')
    .setDescription(`
**Ready to start an auction?**

Click the button below to create your auction listing.

Professional auction management system.


`)
    .setColor('#FF6B35')
    .addFields(
      { name: '**S Y S T E M   S T A T U S**', value: '🟢 **O N L I N E   &   R E A D Y**', inline: true },
      { name: '**R E S P O N S E   T I M E**', value: '⚡ **< 1 second**', inline: true },
      { name: '**S U C C E S S   R A T E**', value: '🎯 **99.9% uptime**', inline: true }
    )
    .setFooter({ text: 'Advanced Auction System v2.0' });
}

client.once('ready', () => {
  console.log(`✅ Bot is ready! Logged in as ${client.user.tag}`);
  logAction('SYSTEM', 'BOT_START', `Bot started as ${client.user.tag}`);
});

client.on('interactionCreate', async (interaction) => {
  try {
    if (interaction.isButton()) {
      await handleButtonInteraction(interaction);
    } else if (interaction.isModalSubmit()) {
      await handleModalSubmit(interaction);
    } else if (interaction.isChatInputCommand()) {
      await handleSlashCommand(interaction);
    } else if (interaction.isStringSelectMenu() && interaction.customId.startsWith('winner_select_')) {
      // Handle winner selection from dropdown
      const auctionId = interaction.customId.split('_')[2];
      const [winnerId, winningBid] = interaction.values[0].split('_');

      try {
        // Create private transaction channel
        const settings = db_helpers.getGuildSettings.get(interaction.guildId);
        const channelName = `transaction-${auctionId}`;
        
        // Validate transaction category if set
        let parentCategory = null;
        if (settings?.transaction_category_id) {
          const categoryChannel = interaction.guild.channels.cache.get(settings.transaction_category_id);
          if (categoryChannel && categoryChannel.type === ChannelType.GuildCategory) {
            parentCategory = settings.transaction_category_id;
          } else {
            console.warn(`Invalid transaction category ID: ${settings.transaction_category_id}. Creating channel without category.`);
          }
        }
        
        const transactionChannel = await interaction.guild.channels.create({
          name: channelName,
          type: ChannelType.GuildText,
          parent: parentCategory
        });

        // Update auction with winner info
        db_helpers.setAuctionWinner.run(winnerId, winningBid, transactionChannel.id, auctionId);

        // Send confirmation in transaction channel
        const auction = db_helpers.getAuction.get(auctionId);
        const winnerEmbed = new EmbedBuilder()
          .setTitle('🏆 **C O N G R A T U L A T I O N S !   Y O U   W O N !**')
          .setDescription(`
**You have been selected as the WINNER!**

**Item:** ${auction.item_name.toUpperCase()}

This is your exclusive transaction channel.


`)
          .addFields(
            { name: '**W I N N I N G   B I D   A M O U N T**', value: `💰 **${winningBid}**`, inline: true },
            { name: '**A U C T I O N   I T E M**', value: `📦 **${auction.item_name}**`, inline: true },
            { name: '**S T A T U S**', value: '✅ **W I N N E R   C O N F I R M E D**', inline: true }
          )
          .setColor('#FFD700')
          .setFooter({ text: 'Private Transaction Channel • Selected by auction creator' })
          .setTimestamp();

        await transactionChannel.send({
          content: `<@${winnerId}> <@${interaction.user.id}>`,
          embeds: [winnerEmbed]
        });

        logAction(interaction.guildId, 'WINNER_SELECTED', `Winner selected for auction ${auctionId}: User ${winnerId} with bid ${winningBid}`, interaction.user.id, auctionId);

        await interaction.update({
          content: `✅ Winner selected! Transaction channel created: ${transactionChannel}`,
          components: []
        });

      } catch (error) {
        console.error('Error creating transaction channel:', error);
        await interaction.update({
          content: '❌ Error creating transaction channel. Please check bot permissions.',
          components: []
        });
      }
    }
  } catch (error) {
    console.error('Error handling interaction:', error);
    console.error('Interaction type:', interaction.type);
    console.error('Interaction customId:', interaction.customId || 'N/A');
    console.error('Command name:', interaction.commandName || 'N/A');
    console.error('Stack trace:', error.stack);
    
    try {
      if (!interaction.replied && !interaction.deferred) {
        await interaction.reply({ 
          content: `❌ An error occurred: ${error.message}`, 
          ephemeral: true 
        });
      } else if (interaction.deferred) {
        await interaction.editReply({ 
          content: `❌ An error occurred: ${error.message}` 
        });
      }
    } catch (replyError) {
      console.error('Error sending error message:', replyError);
    }
  }
});

async function handleButtonInteraction(interaction) {
  const [action, ...params] = interaction.customId.split('_');

  switch (action) {
    case 'create-auction':
      await showAuctionModal(interaction);
      break;
    case 'start-auction':
      await startAuction(interaction, params[0]);
      break;
    case 'end-auction':
      await endAuction(interaction, params[0]);
      break;
    case 'select-winner':
      await selectWinner(interaction, params[0]);
      break;
    case 'restart-auction':
      await restartAuction(interaction, params[0]);
      break;
    case 'close':
      await handleCloseChannelButton(interaction, params.join('_'));
      break;
    case 'transcript':
      await handleTranscriptButton(interaction, params.join('_'));
      break;
    case 'delete':
      if (params[0] === 'auction') {
        await handleDeleteAuctionChannelButton(interaction, params.slice(2).join('_'));
      } else {
        await handleDeleteChannelButton(interaction, params.join('_'));
      }
      break;
  }
}

async function showAuctionModal(interaction) {
  const modal = new ModalBuilder()
    .setCustomId('auction_form')
    .setTitle('Create New Auction');

  const itemNameInput = new TextInputBuilder()
    .setCustomId('item_name')
    .setLabel('Item Name')
    .setStyle(TextInputStyle.Short)
    .setRequired(true)
    .setMaxLength(100);

  const descriptionInput = new TextInputBuilder()
    .setCustomId('description')
    .setLabel('Description')
    .setStyle(TextInputStyle.Paragraph)
    .setRequired(false)
    .setMaxLength(1000);

  const startingPriceInput = new TextInputBuilder()
    .setCustomId('starting_price')
    .setLabel('Preference/Starting Bid (optional)')
    .setStyle(TextInputStyle.Short)
    .setRequired(false)
    .setMaxLength(50);

  const durationInput = new TextInputBuilder()
    .setCustomId('duration')
    .setLabel('Requested Duration (minutes)')
    .setStyle(TextInputStyle.Short)
    .setRequired(true)
    .setValue('10')
    .setMaxLength(3);

  const firstRow = new ActionRowBuilder().addComponents(itemNameInput);
  const secondRow = new ActionRowBuilder().addComponents(descriptionInput);
  const thirdRow = new ActionRowBuilder().addComponents(startingPriceInput);
  const fourthRow = new ActionRowBuilder().addComponents(durationInput);

  modal.addComponents(firstRow, secondRow, thirdRow, fourthRow);
  await interaction.showModal(modal);
}

async function handleModalSubmit(interaction) {
  if (interaction.customId === 'auction_form') {
    await createAuctionFromModal(interaction);
  }
}

async function createAuctionFromModal(interaction) {
  const itemName = interaction.fields.getTextInputValue('item_name');
  const description = interaction.fields.getTextInputValue('description') || null;
  const startingPrice = interaction.fields.getTextInputValue('starting_price') || null;
  const duration = parseInt(interaction.fields.getTextInputValue('duration')) || 10;

  // Security validation for auction data
  const auctionData = { item_name: itemName, description, starting_price: startingPrice, duration_minutes: duration };
  const validation = SecurityValidation.validateAuction(auctionData);
  
  if (!validation.valid) {
    await interaction.reply({
      content: `❌ Invalid auction data: ${validation.errors.join(', ')}`,
      ephemeral: true
    });
    SecurityValidation.auditLog(interaction.guildId, 'AUCTION_CREATION_FAILED', 
      `Invalid auction data by ${interaction.user.id}: ${validation.errors.join(', ')}`, 
      interaction.user.id, null, 'WARNING');
    return;
  }

  // Rate limiting for auction creation
  const rateLimit = SecurityValidation.checkRateLimit(interaction.user.id, 'create_auction', 300, 5); // 5 auctions per 5 minutes
  if (rateLimit.limited) {
    await interaction.reply({
      content: `❌ Rate limit exceeded. Please wait ${Math.ceil(rateLimit.resetTime / 60)} minutes before creating another auction.`,
      ephemeral: true
    });
    return;
  }

  // Create auction in database
  const result = db_helpers.createAuction.run(
    interaction.guildId,
    interaction.user.id,
    itemName,
    description,
    startingPrice,
    duration
  );

  const auctionId = result.lastInsertRowid;
  
  // Get guild settings
  const settings = db_helpers.getGuildSettings.get(interaction.guildId);
  
  // Create auction channel
  const channelName = `auction-${itemName.toLowerCase().replace(/[^a-z0-9]/g, '-')}-${auctionId}`;
  
  try {
    // Check if bot has permission to create channels
    const botMember = await interaction.guild.members.fetch(interaction.client.user.id);
    if (!botMember.permissions.has('ManageChannels')) {
      await interaction.reply({
        content: '❌ Bot needs "Manage Channels" permission to create auction channels. Please check bot permissions in server settings.',
        ephemeral: true
      });
      return;
    }

    // Validate auction category if set
    let parentCategory = null;
    if (settings?.auction_category_id) {
      const categoryChannel = interaction.guild.channels.cache.get(settings.auction_category_id);
      if (categoryChannel && categoryChannel.type === ChannelType.GuildCategory) {
        parentCategory = settings.auction_category_id;
      } else {
        console.warn(`Invalid auction category ID: ${settings.auction_category_id}. Creating channel without category.`);
      }
    }

    const auctionChannel = await interaction.guild.channels.create({
      name: channelName,
      type: ChannelType.GuildText,
      parent: parentCategory,
      reason: `Auction channel for ${itemName}`
    });

    // Set slowmode to 5 seconds
    await auctionChannel.setRateLimitPerUser(5, 'Auction channel slowmode');

    // Update auction with channel ID
    db_helpers.updateAuctionChannel.run(auctionChannel.id, auctionId);

    // Get auction data
    const auction = db_helpers.getAuction.get(auctionId);
    
    // Create auction embed and buttons
    const embed = createAuctionEmbed(auction, 'pending');
    
    const buttons = new ActionRowBuilder()
      .addComponents(
        new ButtonBuilder()
          .setCustomId(`start-auction_${auctionId}`)
          .setLabel('Start Bidding')
          .setStyle(ButtonStyle.Danger),
        new ButtonBuilder()
          .setCustomId(`select-winner_${auctionId}`)
          .setLabel('Select Winner')
          .setStyle(ButtonStyle.Secondary)
          .setDisabled(true)
      );

    await auctionChannel.send({ embeds: [embed], components: [buttons] });

    logAction(interaction.guildId, 'AUCTION_CREATED', `Auction "${itemName}" created in ${auctionChannel.name}`, interaction.user.id, auctionId);

    await interaction.reply({
      content: `✅ Auction created successfully! Check ${auctionChannel}`,
      ephemeral: true
    });

  } catch (error) {
    console.error('Error creating auction channel:', error);
    console.error('Error details:', error.message);
    
    let errorMessage = '❌ Error creating auction channel. ';
    
    if (error.code === 50013) {
      errorMessage += 'Bot lacks "Manage Channels" permission.';
    } else if (error.code === 50001) {
      errorMessage += 'Bot lacks access to the server or channel.';
    } else {
      errorMessage += `Please check bot permissions. Error: ${error.message}`;
    }
    
    await interaction.reply({
      content: errorMessage,
      ephemeral: true
    });
  }
}

async function startAuction(interaction, auctionId) {
  const auction = db_helpers.getAuction.get(auctionId);
  if (!auction) {
    return await interaction.reply({ content: '❌ Auction not found.', ephemeral: true });
  }

  if (auction.status === 'active') {
    return await interaction.reply({ content: '❌ Auction is already active.', ephemeral: true });
  }

  // Update auction status
  const startTime = Math.floor(Date.now() / 1000);
  const endTime = startTime + (auction.duration_minutes * 60);
  
  db_helpers.updateAuctionStatus.run('active', startTime, endTime, auctionId);

  // Update channel permissions to allow bidders to chat
  const channel = interaction.channel;
  const settings = db_helpers.getGuildSettings.get(interaction.guildId);
  
  // Auction is now active

  // Create updated embed
  const embed = createAuctionEmbed(auction, 'active')
    .addFields({ name: '⏰ Ends At', value: `<t:${endTime}:R>`, inline: true });

  const buttons = new ActionRowBuilder()
    .addComponents(
      new ButtonBuilder()
        .setCustomId(`start-auction_${auctionId}`)
        .setLabel('BIDDING ACTIVE')
        .setStyle(ButtonStyle.Danger)
        .setDisabled(true),
      new ButtonBuilder()
        .setCustomId(`end-auction_${auctionId}`)
        .setLabel('END AUCTION')
        .setStyle(ButtonStyle.Secondary)
        .setEmoji('⏹️'),
      new ButtonBuilder()
        .setCustomId(`select-winner_${auctionId}`)
        .setLabel('SELECT WINNER')
        .setStyle(ButtonStyle.Success)
        .setEmoji('🏆')
    );

  await interaction.update({ embeds: [embed], components: [buttons] });

  // Set timer to auto-end auction
  const timeoutId = setTimeout(async () => {
    await autoEndAuction(auctionId);
  }, auction.duration_minutes * 60 * 1000);

  activeTimers.set(auctionId, timeoutId);

  await channel.send(`**Auction Started** - Bidding is now open. Ends <t:${endTime}:R>\nWinner will be selected by auction creator.`);

  logAction(interaction.guildId, 'AUCTION_STARTED', `Auction ${auctionId} started`, interaction.user.id, auctionId);
}

async function endAuction(interaction, auctionId) {
  const auction = db_helpers.getAuction.get(auctionId);
  if (!auction) {
    return await interaction.reply({ content: '❌ Auction not found.', ephemeral: true });
  }

  if (auction.status !== 'active') {
    return await interaction.reply({ content: '❌ Auction is not active.', ephemeral: true });
  }

  await performAuctionEnd(auctionId, interaction);
}

async function autoEndAuction(auctionId) {
  await performAuctionEnd(auctionId);
}

async function performAuctionEnd(auctionId, interaction = null) {
  // Clear timer
  if (activeTimers.has(auctionId)) {
    clearTimeout(activeTimers.get(auctionId));
    activeTimers.delete(auctionId);
  }

  const auction = db_helpers.getAuction.get(auctionId);
  if (!auction) return;

  // Update auction status
  const endTime = Math.floor(Date.now() / 1000);
  db_helpers.updateAuctionStatus.run('ended', auction.started_at, endTime, auctionId);

  // Get channel and disable bidding
  const channel = client.channels.cache.get(auction.channel_id);
  if (channel) {
    const settings = db_helpers.getGuildSettings.get(auction.guild_id);
    
    // Auction has ended

    // Get highest bid
    const highestBid = db_helpers.getHighestBid.get(auctionId);
    
    const embed = createAuctionEmbed(auction, 'ended');
    if (highestBid) {
      embed.addFields({ name: '🏆 Highest Bid', value: `${highestBid.amount} by <@${highestBid.user_id}>`, inline: true });
    }

    const buttons = new ActionRowBuilder()
      .addComponents(
        new ButtonBuilder()
          .setCustomId(`restart-auction_${auctionId}`)
          .setLabel('Restart Auction')
          .setStyle(ButtonStyle.Secondary),
        new ButtonBuilder()
          .setCustomId(`select-winner_${auctionId}`)
          .setLabel('Select Winner')
          .setStyle(ButtonStyle.Success)
      );

    const message = interaction 
      ? await interaction.update({ embeds: [embed], components: [buttons] })
      : await channel.send({ embeds: [embed], components: [buttons] });

    await channel.send('⏰ **AUCTION ENDED!** Bidding is now closed. Admin can select a winner or restart the auction.');
  }

  logAction(auction.guild_id, 'AUCTION_ENDED', `Auction ${auctionId} ended`, null, auctionId);
}

async function selectWinner(interaction, auctionId) {
  const auction = db_helpers.getAuction.get(auctionId);
  if (!auction) {
    return await interaction.reply({ content: '❌ Auction not found.', ephemeral: true });
  }

  // Get all bids for this auction
  const bids = db_helpers.getBidsForAuction.all(auctionId);
  
  if (bids.length === 0) {
    return await interaction.reply({ content: '❌ No bids found for this auction.', ephemeral: true });
  }

  // Create dropdown with bidders
  
  const options = bids.map(bid => ({
    label: `${bid.amount} - User ${bid.user_id.slice(-4)}`,
    description: `Bid: ${bid.amount}`,
    value: `${bid.user_id}_${bid.amount}`
  }));

  // Limit to 25 options (Discord limit)
  const limitedOptions = options.slice(0, 25);

  const selectMenu = new StringSelectMenuBuilder()
    .setCustomId(`winner_select_${auctionId}`)
    .setPlaceholder('Select the auction winner')
    .addOptions(limitedOptions);

  const row = new ActionRowBuilder().addComponents(selectMenu);

  await interaction.reply({
    content: 'Select the winning bidder:',
    components: [row],
    ephemeral: true
  });
}

async function restartAuction(interaction, auctionId) {
  const auction = db_helpers.getAuction.get(auctionId);
  if (!auction) {
    return await interaction.reply({ content: '❌ Auction not found.', ephemeral: true });
  }

  // Reset auction status
  db_helpers.updateAuctionStatus.run('pending', null, null, auctionId);

  // Reset channel permissions
  const channel = interaction.channel;
  const settings = db_helpers.getGuildSettings.get(interaction.guildId);
  
  // Reset auction for restart

  // Create updated embed
  const embed = createAuctionEmbed(auction, 'pending');

  const buttons = new ActionRowBuilder()
    .addComponents(
      new ButtonBuilder()
        .setCustomId(`start-auction_${auctionId}`)
        .setLabel('Start Bidding')
        .setStyle(ButtonStyle.Danger),
      new ButtonBuilder()
        .setCustomId(`select-winner_${auctionId}`)
        .setLabel('Select Winner')
        .setStyle(ButtonStyle.Secondary)
        .setDisabled(true)
    );

  await interaction.update({ embeds: [embed], components: [buttons] });

  logAction(interaction.guildId, 'AUCTION_RESTARTED', `Auction ${auctionId} restarted`, interaction.user.id, auctionId);
}

async function handleCloseChannelButton(interaction, channelId) {
  try {
    // Check permissions (auctioneer role or admin)
    const hasAuctioneerRole = interaction.member.roles.cache.has('1402635856216326225');
    const hasAdminPerms = interaction.member.permissions.has('Administrator');
    
    if (!hasAuctioneerRole && !hasAdminPerms) {
      return await interaction.reply({
        content: '❌ You need auctioneer role or admin permissions to close channels.',
        ephemeral: true
      });
    }

    const channelName = interaction.channel.name;
    
    // Extract auction ID and close auction if it's an auction channel
    if (channelName.startsWith('auction-')) {
      const parts = channelName.split('-');
      const auctionId = parts[parts.length - 1];
      
      if (auctionId && !isNaN(auctionId)) {
        const auction = db_helpers.getAuction.get(auctionId);
        if (auction && auction.status === 'active') {
          db_helpers.updateAuctionStatus.run('ended', auction.started_at, Math.floor(Date.now() / 1000), auctionId);
          db_helpers.addLog.run(interaction.guildId, 'AUCTION_CLOSED', `Auction ${auctionId} closed by ${interaction.user.username}`, interaction.user.id, auctionId);
        }
      }
    }

    await interaction.update({
      content: '⏳ Closing channel in 5 seconds...',
      embeds: [],
      components: []
    });

    setTimeout(async () => {
      try {
        await interaction.channel.delete('Closed by auctioneer/admin');
      } catch (error) {
        console.error('Error deleting channel:', error);
      }
    }, 5000);

  } catch (error) {
    console.error('Error in close channel button:', error);
    await interaction.reply({
      content: '❌ Error closing channel. Please check bot permissions.',
      ephemeral: true
    });
  }
}

async function handleTranscriptButton(interaction, channelId) {
  try {
    // Check permissions
    const hasAuctioneerRole = interaction.member.roles.cache.has('1402635856216326225');
    const hasAdminPerms = interaction.member.permissions.has('Administrator');
    
    if (!hasAuctioneerRole && !hasAdminPerms) {
      return await interaction.reply({
        content: '❌ You need auctioneer role or admin permissions to generate transcripts.',
        ephemeral: true
      });
    }

    await interaction.reply({
      content: '📜 Generating transcript...',
      ephemeral: true
    });

    // Fetch all messages from the channel
    const messages = [];
    let lastMessageId;
    
    while (true) {
      const options = { limit: 100 };
      if (lastMessageId) {
        options.before = lastMessageId;
      }
      
      const fetchedMessages = await interaction.channel.messages.fetch(options);
      if (fetchedMessages.size === 0) break;
      
      messages.push(...fetchedMessages.values());
      lastMessageId = fetchedMessages.last().id;
    }

    // Sort messages by creation time (oldest first)
    messages.sort((a, b) => a.createdTimestamp - b.createdTimestamp);

    // Generate transcript content
    const transcript = messages.map(msg => {
      const timestamp = new Date(msg.createdTimestamp).toLocaleString();
      const author = msg.author.username;
      const content = msg.content || '[No text content]';
      return `[${timestamp}] ${author}: ${content}`;
    }).join('\n');

    // Create transcript file
    const transcriptBuffer = Buffer.from(transcript, 'utf-8');
    const channelName = interaction.channel.name;
    const fileName = `transcript-${channelName}-${new Date().toISOString().split('T')[0]}.txt`;

    // Send transcript file to user
    await interaction.followUp({
      content: `📜 Transcript generated for ${channelName}`,
      files: [{
        attachment: transcriptBuffer,
        name: fileName
      }],
      ephemeral: true
    });

    // Also send transcript to the designated transcript channel
    try {
      const transcriptChannel = interaction.guild.channels.cache.get('1392862909243326496');
      if (transcriptChannel) {
        await transcriptChannel.send({
          content: `📜 Transaction transcript for ${channelName}`,
          files: [{
            attachment: transcriptBuffer,
            name: fileName
          }]
        });
      }
    } catch (error) {
      console.error('Error sending transcript to designated channel:', error);
    }

    // Log the action
    db_helpers.addLog.run(interaction.guildId, 'TRANSCRIPT_GENERATED', `Transcript generated for ${channelName}`, interaction.user.id);
    
    // If this is a transaction channel, offer to delete the auction channel after transcript
    if (channelName.startsWith('transaction-')) {
      const auctionId = channelName.split('-')[1];
      const auction = db_helpers.getAuction.get(auctionId);
      
      if (auction && auction.channel_id) {
        const auctionChannel = interaction.guild.channels.cache.get(auction.channel_id);
        if (auctionChannel) {
          const deleteButton = new ActionRowBuilder()
            .addComponents(
              new ButtonBuilder()
                .setCustomId(`delete_auction_channel_${auction.channel_id}`)
                .setLabel('Delete Auction Channel')
                .setStyle(ButtonStyle.Danger)
                .setEmoji('🗑️')
            );
          
          await interaction.followUp({
            content: `Transcript completed. Would you like to delete the auction channel ${auctionChannel}?`,
            components: [deleteButton],
            ephemeral: true
          });
        }
      }
    }

  } catch (error) {
    console.error('Error generating transcript:', error);
    await interaction.followUp({
      content: '❌ Error generating transcript. Please try again.',
      ephemeral: true
    });
  }
}

async function handleDeleteChannelButton(interaction, channelId) {
  try {
    // Check permissions
    const hasAuctioneerRole = interaction.member.roles.cache.has('1402635856216326225');
    const hasAdminPerms = interaction.member.permissions.has('Administrator');
    
    if (!hasAuctioneerRole && !hasAdminPerms) {
      return await interaction.reply({
        content: '❌ You need auctioneer role or admin permissions to delete channels.',
        ephemeral: true
      });
    }

    const channelName = interaction.channel.name;

    // Extract auction ID and update auction status if it's an auction channel
    if (channelName.startsWith('auction-')) {
      const parts = channelName.split('-');
      const auctionId = parts[parts.length - 1];
      
      if (auctionId && !isNaN(auctionId)) {
        const auction = db_helpers.getAuction.get(auctionId);
        if (auction && auction.status === 'active') {
          db_helpers.updateAuctionStatus.run('ended', auction.started_at, Math.floor(Date.now() / 1000), auctionId);
          db_helpers.addLog.run(interaction.guildId, 'AUCTION_DELETED', `Auction ${auctionId} deleted by ${interaction.user.username}`, interaction.user.id, auctionId);
        }
      }
    }

    await interaction.update({
      content: '🗑️ Deleting channel immediately...',
      embeds: [],
      components: []
    });

    // Delete channel immediately
    setTimeout(async () => {
      try {
        await interaction.channel.delete('Deleted by auctioneer/admin');
      } catch (error) {
        console.error('Error deleting channel:', error);
      }
    }, 1000);

  } catch (error) {
    console.error('Error in delete channel button:', error);
    await interaction.reply({
      content: '❌ Error deleting channel. Please check bot permissions.',
      ephemeral: true
    });
  }
}

async function handleDeleteAuctionChannelButton(interaction, channelId) {
  try {
    // Check permissions
    const hasAuctioneerRole = interaction.member.roles.cache.has('1402635856216326225');
    const hasAdminPerms = interaction.member.permissions.has('Administrator');
    
    if (!hasAuctioneerRole && !hasAdminPerms) {
      return await interaction.reply({
        content: '❌ You need auctioneer role or admin permissions to delete auction channels.',
        ephemeral: true
      });
    }

    const auctionChannel = interaction.guild.channels.cache.get(channelId);
    if (!auctionChannel) {
      return await interaction.reply({
        content: '❌ Auction channel not found or already deleted.',
        ephemeral: true
      });
    }

    const channelName = auctionChannel.name;

    // Extract auction ID and update auction status if it's an auction channel
    if (channelName.startsWith('auction-')) {
      const parts = channelName.split('-');
      const auctionId = parts[parts.length - 1];
      
      if (auctionId && !isNaN(auctionId)) {
        const auction = db_helpers.getAuction.get(auctionId);
        if (auction && auction.status === 'active') {
          db_helpers.updateAuctionStatus.run('ended', auction.started_at, Math.floor(Date.now() / 1000), auctionId);
          db_helpers.addLog.run(interaction.guildId, 'AUCTION_DELETED', `Auction ${auctionId} deleted after transcript by ${interaction.user.username}`, interaction.user.id, auctionId);
        }
      }
    }

    await interaction.reply({
      content: `🗑️ Deleting auction channel ${auctionChannel.name}...`,
      ephemeral: true
    });

    // Delete auction channel after confirmation
    setTimeout(async () => {
      try {
        await auctionChannel.delete('Deleted after transcript completion');
      } catch (error) {
        console.error('Error deleting auction channel:', error);
      }
    }, 2000);

  } catch (error) {
    console.error('Error in delete auction channel button:', error);
    await interaction.reply({
      content: '❌ Error deleting auction channel. Please check bot permissions.',
      ephemeral: true
    });
  }
}

// Handle bidding messages
client.on('messageCreate', async (message) => {
  if (message.author.bot) return;
  
  // Check if message is in an auction channel
  const auction = db_helpers.getAuctionByChannel.get(message.channel.id);
  if (!auction || auction.status !== 'active') return;

  // Check if auction is paused (using 'pending' status for paused)
  if (auction.status === 'pending') {
    await message.react('⏸️');
    return;
  }

  // Check if message looks like a bid (contains numbers)
  const bidMatch = message.content.match(/^(\d+(?:\.\d+)?)$/);
  if (!bidMatch) return;

  const bidAmount = bidMatch[1];
  
  try {
    // Security validation - Rate limiting
    const rateLimit = SecurityValidation.checkRateLimit(message.author.id, 'bid', 60, 10);
    if (rateLimit.limited) {
      await message.react('⏱️');
      const replyMsg = await message.reply(`❌ Rate limit exceeded. Please wait ${rateLimit.resetTime} seconds before bidding again.`);
      setTimeout(() => replyMsg.delete().catch(() => {}), 5000);
      return;
    }

    // Get previous bids for validation
    const previousBids = db_helpers.getBidsForAuction.all(auction.id);
    
    // Validate bid amount and auction state
    const bidValidation = SecurityValidation.validateBid(bidAmount, auction, previousBids);
    if (!bidValidation.valid) {
      await message.react('❌');
      const replyMsg = await message.reply(`❌ Invalid bid: ${bidValidation.errors.join(', ')}`);
      setTimeout(() => replyMsg.delete().catch(() => {}), 10000);
      
      SecurityValidation.auditLog(message.guild.id, 'BID_REJECTED', 
        `Invalid bid: ${bidAmount} by ${message.author.id} - ${bidValidation.errors.join(', ')}`, 
        message.author.id, auction.id, 'WARNING');
      return;
    }

    // Check for abuse patterns
    const abuseWarnings = SecurityValidation.detectAbusePatterns(message.author.id, auction.id, 'bid');
    if (abuseWarnings.length > 0) {
      SecurityValidation.auditLog(message.guild.id, 'ABUSE_DETECTED', 
        `Potential abuse by ${message.author.id}: ${abuseWarnings.join(', ')}`, 
        message.author.id, auction.id, 'WARNING');
    }

    // Verify user has bidder role or appropriate permissions
    const member = await message.guild.members.fetch(message.author.id);
    const hasBidderRole = member.roles.cache.has('1402635234163560458'); // Bidder role
    const hasAdminPerms = member.permissions.has('Administrator');
    
    if (!hasBidderRole && !hasAdminPerms) {
      await message.react('🚫');
      const replyMsg = await message.reply('❌ You need the bidder role to participate in auctions.');
      setTimeout(() => replyMsg.delete().catch(() => {}), 10000);
      return;
    }

    // Check if auction has ended
    if (auction.end_time && Date.now() / 1000 > auction.end_time) {
      await message.react('⏰');
      const replyMsg = await message.reply('❌ This auction has already ended.');
      setTimeout(() => replyMsg.delete().catch(() => {}), 5000);
      return;
    }
    
    // Add bid to database
    db_helpers.addBid.run(auction.id, message.author.id, bidAmount);
    
    // Enhanced logging with security context
    SecurityValidation.auditLog(message.guild.id, 'BID_PLACED', 
      `Valid bid: ${bidAmount} by ${message.author.username} (${message.author.id})`, 
      message.author.id, auction.id);

  } catch (error) {
    console.error('Error recording bid:', error);
    await message.react('❌');
    SecurityValidation.auditLog(message.guild.id, 'BID_ERROR', 
      `Error recording bid: ${bidAmount} by ${message.author.id} - ${error.message}`, 
      message.author.id, auction.id, 'ERROR');
  }
});

module.exports = client;