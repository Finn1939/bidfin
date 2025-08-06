const { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, PermissionFlagsBits, ChannelType } = require('discord.js');
const { db_helpers } = require('./database');
const { SecurityValidation } = require('./security');

const commands = [
  // Setup command for admins
  new SlashCommandBuilder()
    .setName('auction-setup')
    .setDescription('Set up the auction system for this server')
    .addChannelOption(option =>
      option.setName('log_channel')
        .setDescription('Channel for auction logs')
        .setRequired(false))
    .addRoleOption(option =>
      option.setName('admin_role')
        .setDescription('Role that can manage auctions')
        .setRequired(false))
    .addRoleOption(option =>
      option.setName('bidder_role')
        .setDescription('Role that can participate in auctions')
        .setRequired(false))
    .addChannelOption(option =>
      option.setName('auction_category')
        .setDescription('Category for auction channels')
        .setRequired(false))
    .addChannelOption(option =>
      option.setName('transaction_category')
        .setDescription('Category for transaction channels')
        .setRequired(false))
    .setDefaultMemberPermissions(null),

  // Create auction panel
  new SlashCommandBuilder()
    .setName('auction-panel')
    .setDescription('Create an auction panel for users to start auctions')
    .setDefaultMemberPermissions(null),

  // List active auctions
  new SlashCommandBuilder()
    .setName('auction-list')
    .setDescription('List all active auctions'),

  // View auction logs
  new SlashCommandBuilder()
    .setName('auction-logs')
    .setDescription('View recent auction logs')
    .addIntegerOption(option =>
      option.setName('limit')
        .setDescription('Number of logs to show (default: 10)')
        .setMinValue(1)
        .setMaxValue(50))
    .setDefaultMemberPermissions(null),

  // Manual auction creation (admin only)
  new SlashCommandBuilder()
    .setName('create-auction')
    .setDescription('Manually create an auction (admin only)')
    .addStringOption(option =>
      option.setName('item_name')
        .setDescription('Name of the item being auctioned')
        .setRequired(true))
    .addStringOption(option =>
      option.setName('description')
        .setDescription('Description of the item')
        .setRequired(false))
    .addStringOption(option =>
      option.setName('starting_price')
        .setDescription('Starting price')
        .setRequired(false))
    .addIntegerOption(option =>
      option.setName('duration')
        .setDescription('Duration in minutes (default: 10)')
        .setMinValue(1)
        .setMaxValue(1440))
    .setDefaultMemberPermissions(null),

  // Close auction channel
  new SlashCommandBuilder()
    .setName('close')
    .setDescription('Close the current auction channel (admin only)')
    .setDefaultMemberPermissions(null),

  // Select winner command
  new SlashCommandBuilder()
    .setName('selectwinner')
    .setDescription('Select winner for current auction (admin only)')
    .addUserOption(option =>
      option.setName('winner')
        .setDescription('User who won the auction')
        .setRequired(true))
    .setDefaultMemberPermissions(null),

  // Extend auction duration
  new SlashCommandBuilder()
    .setName('extend')
    .setDescription('Extend auction duration (admin only)')
    .addIntegerOption(option =>
      option.setName('minutes')
        .setDescription('Additional minutes to add')
        .setRequired(true)
        .setMinValue(1)
        .setMaxValue(120))
    .setDefaultMemberPermissions(null),

  // Get auction info
  new SlashCommandBuilder()
    .setName('info')
    .setDescription('Get detailed information about current auction')
    .setDefaultMemberPermissions(null),

  // Add/remove user from auction
  new SlashCommandBuilder()
    .setName('adduser')
    .setDescription('Add user to auction channel (admin only)')
    .addUserOption(option =>
      option.setName('user')
        .setDescription('User to add to the auction')
        .setRequired(true))
    .setDefaultMemberPermissions(null),

  // Remove user from auction
  new SlashCommandBuilder()
    .setName('removeuser')
    .setDescription('Remove user from auction channel (admin only)')
    .addUserOption(option =>
      option.setName('user')
        .setDescription('User to remove from the auction')
        .setRequired(true))
    .setDefaultMemberPermissions(null),

  // Auction statistics
  new SlashCommandBuilder()
    .setName('stats')
    .setDescription('Show auction statistics and bid summary')
    .setDefaultMemberPermissions(null),

  // Emergency pause auction
  new SlashCommandBuilder()
    .setName('pause')
    .setDescription('Pause active auction (admin only)')
    .setDefaultMemberPermissions(null),

  // Resume paused auction
  new SlashCommandBuilder()
    .setName('resume')
    .setDescription('Resume paused auction (admin only)')
    .setDefaultMemberPermissions(null)
];

// Command handlers
async function handleSlashCommand(interaction) {
  const { commandName } = interaction;

  switch (commandName) {
    case 'auction-setup':
      await handleSetupCommand(interaction);
      break;
    case 'auction-panel':
      await handlePanelCommand(interaction);
      break;
    case 'auction-list':
      await handleListCommand(interaction);
      break;
    case 'auction-logs':
      await handleLogsCommand(interaction);
      break;
    case 'create-auction':
      await handleCreateCommand(interaction);
      break;
    case 'close':
      await handleCloseCommand(interaction);
      break;
    case 'selectwinner':
      await handleSelectWinnerCommand(interaction);
      break;
    case 'extend':
      await handleExtendCommand(interaction);
      break;
    case 'info':
      await handleInfoCommand(interaction);
      break;
    case 'adduser':
      await handleAddUserCommand(interaction);
      break;
    case 'removeuser':
      await handleRemoveUserCommand(interaction);
      break;
    case 'stats':
      await handleStatsCommand(interaction);
      break;
    case 'pause':
      await handlePauseCommand(interaction);
      break;
    case 'resume':
      await handleResumeCommand(interaction);
      break;
    default:
      await interaction.reply({ content: 'Unknown command!', ephemeral: true });
  }
}

async function handleSetupCommand(interaction) {
  const logChannel = interaction.options.getChannel('log_channel');
  const adminRole = interaction.options.getRole('admin_role');
  const bidderRole = interaction.options.getRole('bidder_role');
  const auctionCategory = interaction.options.getChannel('auction_category');
  const transactionCategory = interaction.options.getChannel('transaction_category');

  try {
    // Validate category channels
    if (auctionCategory && auctionCategory.type !== ChannelType.GuildCategory) {
      return await interaction.reply({
        content: '❌ Auction category must be a category channel, not a text or voice channel.',
        ephemeral: true
      });
    }
    
    if (transactionCategory && transactionCategory.type !== ChannelType.GuildCategory) {
      return await interaction.reply({
        content: '❌ Transaction category must be a category channel, not a text or voice channel.',
        ephemeral: true
      });
    }

    // Get current settings
    const currentSettings = db_helpers.getGuildSettings.get(interaction.guildId) || {};

    // Update settings
    db_helpers.updateGuildSettings.run(
      interaction.guildId,
      adminRole?.id || currentSettings.admin_role_id,
      bidderRole?.id || currentSettings.bidder_role_id,
      logChannel?.id || currentSettings.log_channel_id,
      auctionCategory?.id || currentSettings.auction_category_id,
      transactionCategory?.id || currentSettings.transaction_category_id
    );

    const embed = new EmbedBuilder()
      .setTitle('✅ Auction System Setup Complete')
      .setColor('#00FF00')
      .addFields(
        { name: '📝 Log Channel', value: logChannel ? `${logChannel}` : 'Not set', inline: true },
        { name: '👑 Admin Role', value: adminRole ? `${adminRole}` : 'Not set', inline: true },
        { name: '🏷️ Bidder Role', value: bidderRole ? `${bidderRole}` : 'Not set', inline: true },
        { name: '📁 Auction Category', value: auctionCategory ? `${auctionCategory}` : 'Not set', inline: true },
        { name: '💼 Transaction Category', value: transactionCategory ? `${transactionCategory}` : 'Not set', inline: true }
      )
      .setTimestamp();

    await interaction.reply({ embeds: [embed], ephemeral: true });

    // Log the setup
    db_helpers.addLog.run(interaction.guildId, 'SETUP_UPDATED', 'Auction system settings updated', interaction.user.id);

  } catch (error) {
    console.error('Error updating settings:', error);
    await interaction.reply({ content: '❌ Error updating settings. Please try again.', ephemeral: true });
  }
}

async function handlePanelCommand(interaction) {
  const embed = new EmbedBuilder()
    .setTitle('**Auction System**')
    .setDescription('Create and manage auctions with controlled bidding processes.')
    .setColor('#8B0000')
    .addFields(
      { 
        name: 'How it works', 
        value: '1. Create auction listing\n2. Add item details\n3. Start bidding period\n4. Review bid submissions\n5. Select winning bidder', 
        inline: false 
      },
      { 
        name: 'Requirements', 
        value: 'Bidding requires the @bidders role.', 
        inline: false 
      }
    )
    .setFooter({ text: 'Auction System | Winner selected by auction creator' })
    .setTimestamp();

  const button = new ActionRowBuilder()
    .addComponents(
      new ButtonBuilder()
        .setCustomId('create-auction')
        .setLabel('Create Auction')
        .setStyle(ButtonStyle.Danger)
    );

  await interaction.reply({ embeds: [embed], components: [button] });
}

async function handleListCommand(interaction) {
  try {
    const activeAuctions = db_helpers.getActiveAuctions.all('active');
    
    if (activeAuctions.length === 0) {
      const embed = new EmbedBuilder()
        .setTitle('📋 Active Auctions')
        .setDescription('No active auctions at the moment.')
        .setColor('#FFA500');
      
      return await interaction.reply({ embeds: [embed] });
    }

    const embed = new EmbedBuilder()
      .setTitle('📋 Active Auctions')
      .setColor('#00FF00')
      .setTimestamp();

    let description = '';
    for (const auction of activeAuctions) {
      const channel = interaction.guild.channels.cache.get(auction.channel_id);
      const endTime = auction.started_at + (auction.duration_minutes * 60);
      
      description += `**${auction.item_name}** (ID: ${auction.id})\n`;
      description += `Channel: ${channel || 'Unknown'}\n`;
      description += `Ends: <t:${endTime}:R>\n\n`;
    }

    embed.setDescription(description);
    await interaction.reply({ embeds: [embed] });

  } catch (error) {
    console.error('Error listing auctions:', error);
    await interaction.reply({ content: '❌ Error retrieving auction list.', ephemeral: true });
  }
}

async function handleLogsCommand(interaction) {
  const limit = interaction.options.getInteger('limit') || 10;
  
  try {
    const logs = db_helpers.getLogs.all(interaction.guildId, limit);
    
    if (logs.length === 0) {
      const embed = new EmbedBuilder()
        .setTitle('📊 Auction Logs')
        .setDescription('No logs found.')
        .setColor('#FFA500');
      
      return await interaction.reply({ embeds: [embed], ephemeral: true });
    }

    const embed = new EmbedBuilder()
      .setTitle('📊 Auction Logs')
      .setColor('#0099FF')
      .setTimestamp();

    let description = '';
    for (const log of logs) {
      const timestamp = `<t:${log.timestamp}:t>`;
      const user = log.user_id ? `<@${log.user_id}>` : 'System';
      description += `${timestamp} - **${log.action}** by ${user}\n`;
      if (log.details) description += `  └ ${log.details}\n`;
      description += '\n';
    }

    embed.setDescription(description);
    await interaction.reply({ embeds: [embed], ephemeral: true });

  } catch (error) {
    console.error('Error retrieving logs:', error);
    await interaction.reply({ content: '❌ Error retrieving logs.', ephemeral: true });
  }
}

async function handleCreateCommand(interaction) {
  const itemName = interaction.options.getString('item_name');
  const description = interaction.options.getString('description') || null;
  const startingPrice = interaction.options.getString('starting_price') || null;
  const duration = interaction.options.getInteger('duration') || 10;

  try {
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
      permissionOverwrites: [
        {
          id: interaction.guild.roles.everyone,
          allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.AddReactions],
          deny: [PermissionFlagsBits.SendMessages]
        },
        {
          id: settings?.bidder_role_id || interaction.guild.roles.everyone,
          allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.AddReactions]
        }
      ]
    });

    // Set slowmode to 5 seconds
    await auctionChannel.setRateLimitPerUser(5, 'Auction channel slowmode');

    // Update auction with channel ID
    db_helpers.updateAuctionChannel.run(auctionChannel.id, auctionId);

    // Get auction data
    const auction = db_helpers.getAuction.get(auctionId);
    
    // Create auction embed and buttons (using the function from bot.js)
    const embed = new EmbedBuilder()
      .setTitle(`**${auction.item_name.toUpperCase()} - N E W   A U C T I O N**`)
      .setDescription(`
**Item Description:**
${auction.description || 'Premium auction item - details available upon request'}

**Ready to start bidding? Admins can activate this auction.**


`)
      .addFields(
        { name: '**S T A R T I N G   P R I C E**', value: `💰 **${auction.starting_price || 'Open to offers'}**`, inline: true },
        { name: '**A U C T I O N   D U R A T I O N**', value: `⏱️ **${auction.duration_minutes} minutes**`, inline: true },
        { name: '**C U R R E N T   S T A T U S**', value: '⏳ **A W A I T I N G   S T A R T**', inline: true }
      )
      .setFooter({ text: `ID: ${auction.id} • Professional Auction System` })
      .setTimestamp()
      .setColor('#FF6B35');
    
    const buttons = new ActionRowBuilder()
      .addComponents(
        new ButtonBuilder()
          .setCustomId(`start-auction_${auctionId}`)
          .setLabel('START AUCTION')
          .setStyle(ButtonStyle.Success)
          .setEmoji('🔥'),
        new ButtonBuilder()
          .setCustomId(`select-winner_${auctionId}`)
          .setLabel('SELECT WINNER')
          .setStyle(ButtonStyle.Primary)
          .setEmoji('🏆')
          .setDisabled(true)
      );

    await auctionChannel.send({ embeds: [embed], components: [buttons] });

    db_helpers.addLog.run(interaction.guildId, 'AUCTION_CREATED', `Auction "${itemName}" created in ${auctionChannel.name}`, interaction.user.id, auctionId);

    await interaction.reply({
      content: `✅ Auction created successfully! Check ${auctionChannel}`,
      ephemeral: true
    });

  } catch (error) {
    console.error('Error creating auction:', error);
    await interaction.reply({
      content: '❌ Error creating auction. Please check bot permissions.',
      ephemeral: true
    });
  }
}

async function handleCloseCommand(interaction) {
  try {
    // Check if user has admin permissions (including auctioneer role)
    const settings = db_helpers.getGuildSettings.get(interaction.guildId);
    const hasAdminRole = settings?.admin_role_id && interaction.member.roles.cache.has(settings.admin_role_id);
    const hasAuctioneerRole = interaction.member.roles.cache.has('1402635856216326225'); // Auctioneer role
    const hasAdminPerms = interaction.member.permissions.has('Administrator');
    
    if (!hasAdminRole && !hasAuctioneerRole && !hasAdminPerms) {
      return await interaction.reply({
        content: '❌ You need admin permissions, auctioneer role, or the admin role to close auction channels.',
        ephemeral: true
      });
    }

    // Check if this is an auction channel
    const channelName = interaction.channel.name;
    if (!channelName.startsWith('auction-') && !channelName.startsWith('transaction-')) {
      return await interaction.reply({
        content: '❌ This command can only be used in auction or transaction channels.',
        ephemeral: true
      });
    }

    const isTransactionChannel = channelName.startsWith('transaction-');
    
    // Create embed with channel closure options (transcript only for transaction channels)
    const embed = new EmbedBuilder()
      .setTitle('⚙️ **C H A N N E L   M A N A G E M E N T   C E N T E R**')
      .setDescription(`
**Managing:** ${channelName.startsWith('auction-') ? 'A U C T I O N   C H A N N E L' : 'T R A N S A C T I O N   C H A N N E L'}

**Select your preferred action below:**


`)
      .addFields(
        { name: '**C L O S E   C H A N N E L**', value: '🔒 **End auction & close safely**', inline: true },
        ...(isTransactionChannel ? [{ name: '**G E N E R A T E   T R A N S C R I P T**', value: '📜 **Create permanent record**', inline: true }] : []),
        { name: '**D E L E T E   C H A N N E L**', value: '🗑️ **Immediate removal**', inline: true }
      )
      .setColor('#FF6B35')
      .setFooter({ text: 'Professional Channel Management • Admin Tools' })
      .setTimestamp();

    // Create action buttons (only show transcript for transaction channels)
    const buttonComponents = [
      new ButtonBuilder()
        .setCustomId(`close_channel_${interaction.channel.id}`)
        .setLabel('Close')
        .setStyle(ButtonStyle.Secondary)
        .setEmoji('🔒'),
      new ButtonBuilder()
        .setCustomId(`delete_channel_${interaction.channel.id}`)
        .setLabel('Delete')
        .setStyle(ButtonStyle.Danger)
        .setEmoji('🗑️')
    ];

    if (isTransactionChannel) {
      buttonComponents.splice(1, 0, new ButtonBuilder()
        .setCustomId(`transcript_channel_${interaction.channel.id}`)
        .setLabel('Transcript')
        .setStyle(ButtonStyle.Primary)
        .setEmoji('📜'));
    }

    const buttons = new ActionRowBuilder().addComponents(buttonComponents);

    await interaction.reply({
      embeds: [embed],
      components: [buttons],
      ephemeral: false
    });

  } catch (error) {
    console.error('Error in close command:', error);
    await interaction.reply({
      content: '❌ Error processing close command. Please check bot permissions.',
      ephemeral: true
    });
  }
}

async function handleSelectWinnerCommand(interaction) {
  try {
    // Check if user has admin permissions (including auctioneer role)
    const settings = db_helpers.getGuildSettings.get(interaction.guildId);
    const hasAdminRole = settings?.admin_role_id && interaction.member.roles.cache.has(settings.admin_role_id);
    const hasAuctioneerRole = interaction.member.roles.cache.has('1402635856216326225'); // Auctioneer role
    const hasAdminPerms = interaction.member.permissions.has('Administrator');
    
    if (!hasAdminRole && !hasAuctioneerRole && !hasAdminPerms) {
      return await interaction.reply({
        content: '❌ You need admin permissions, auctioneer role, or the admin role to select auction winners.',
        ephemeral: true
      });
    }

    // Check if in auction channel
    const auctionChannelName = interaction.channel.name;
    if (!auctionChannelName.startsWith('auction-')) {
      return await interaction.reply({
        content: '❌ This command can only be used in auction channels.',
        ephemeral: true
      });
    }

    // Extract auction ID from channel name
    const parts = auctionChannelName.split('-');
    const auctionId = parts[parts.length - 1];
    const winner = interaction.options.getUser('winner');

    // Validate auction exists and is active
    const auction = db_helpers.getAuction.get(auctionId);
    if (!auction) {
      return await interaction.reply({
        content: '❌ Auction not found in this channel.',
        ephemeral: true
      });
    }

    if (auction.status === 'ended' && auction.winner_id) {
      return await interaction.reply({
        content: '❌ This auction already has a winner selected.',
        ephemeral: true
      });
    }

    // Security check: Verify the winner actually placed a bid
    const winnerBids = db_helpers.getBidsForUser.all(auctionId, winner.id);
    if (winnerBids.length === 0) {
      return await interaction.reply({
        content: '❌ Selected user has not placed any bids in this auction.',
        ephemeral: true
      });
    }

    // Get the highest bid from the winner (for transaction record)
    winnerBids.sort((a, b) => parseFloat(b.amount) - parseFloat(a.amount));
    const winningBid = winnerBids[0].amount;

    // Create transaction channel
    const transactionChannelName = `transaction-${auctionId}`;
    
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
      name: transactionChannelName,
      type: ChannelType.GuildText,
      parent: parentCategory,
      permissionOverwrites: [
        {
          id: interaction.guild.roles.everyone,
          deny: [PermissionFlagsBits.ViewChannel]
        },
        {
          id: winner.id,
          allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory]
        },
        {
          id: interaction.user.id,
          allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory]
        }
      ]
    });

    // Update auction with winner info
    db_helpers.setAuctionWinner.run(winner.id, winningBid, transactionChannel.id, auctionId);
    db_helpers.updateAuctionStatus.run('ended', null, null, auctionId);

    // Create winner embed
    const winnerEmbed = new EmbedBuilder()
      .setTitle('🏆 **A U C T I O N   W I N N E R   S E L E C T E D !**')
      .setDescription(`
**C O N G R A T U L A T I O N S !**

You have been selected as the WINNER!

**Item:** ${auction.item_name.toUpperCase()}


`)
      .addFields(
        { name: '**W I N N I N G   B I D   A M O U N T**', value: `💰 **${winningBid}**`, inline: true },
        { name: '**A U C T I O N   I T E M**', value: `📦 **${auction.item_name}**`, inline: true },
        { name: '**A U C T I O N   I D**', value: `🆔 **${auctionId}**`, inline: true }
      )
      .setColor('#FFD700')
      .setFooter({ text: 'Private Transaction Channel • Selected by admin • Premium Auction Service' })
      .setTimestamp();

    await transactionChannel.send({
      content: `<@${winner.id}> <@${interaction.user.id}>`,
      embeds: [winnerEmbed]
    });

    // Log the action
    db_helpers.addLog.run(interaction.guildId, 'WINNER_SELECTED', `Winner selected for auction ${auctionId}: ${winner.username} with bid ${winningBid}`, interaction.user.id, auctionId);

    await interaction.reply({
      content: `✅ Winner selected! ${winner} has been chosen as the winner with bid ${winningBid}. Transaction channel created: ${transactionChannel}`,
      ephemeral: true
    });

  } catch (error) {
    console.error('Error in selectwinner command:', error);
    await interaction.reply({
      content: '❌ Error selecting winner. Please check bot permissions and try again.',
      ephemeral: true
    });
  }
}

// New command handlers
async function handleExtendCommand(interaction) {
  try {
    // Check permissions
    const settings = db_helpers.getGuildSettings.get(interaction.guildId);
    const hasAdminRole = settings?.admin_role_id && interaction.member.roles.cache.has(settings.admin_role_id);
    const hasAuctioneerRole = interaction.member.roles.cache.has('1402635856216326225');
    const hasAdminPerms = interaction.member.permissions.has('Administrator');
    
    if (!hasAdminRole && !hasAuctioneerRole && !hasAdminPerms) {
      return await interaction.reply({
        content: '❌ You need admin permissions or auctioneer role to extend auctions.',
        ephemeral: true
      });
    }

    // Check if in auction channel
    const channelName = interaction.channel.name;
    if (!channelName.startsWith('auction-')) {
      return await interaction.reply({
        content: '❌ This command can only be used in auction channels.',
        ephemeral: true
      });
    }

    // Extract auction ID
    const parts = channelName.split('-');
    const auctionId = parts[parts.length - 1];
    const auction = db_helpers.getAuction.get(auctionId);
    
    if (!auction || auction.status !== 'active') {
      return await interaction.reply({
        content: '❌ No active auction found in this channel.',
        ephemeral: true
      });
    }

    const additionalMinutes = interaction.options.getInteger('minutes');
    const newEndTime = auction.end_time + (additionalMinutes * 60);
    
    // Update auction end time
    db_helpers.updateAuctionStatus.run('active', auction.started_at, newEndTime, auctionId);
    
    // Reset channel permissions to allow @bidders to chat again
    try {
      const bidderRoleId = '1402635234163560458'; // Bidder role
      await interaction.channel.permissionOverwrites.edit(bidderRoleId, {
        ViewChannel: true,
        SendMessages: true,
        AddReactions: true
      });
      
      // Also reset @everyone permissions to ensure proper access
      await interaction.channel.permissionOverwrites.edit(interaction.guild.roles.everyone, {
        ViewChannel: true,
        AddReactions: true,
        SendMessages: false
      });
    } catch (error) {
      console.error('Error updating channel permissions during extend:', error);
    }
    
    const extendEmbed = new EmbedBuilder()
      .setTitle('⚡ **A U C T I O N   E X T E N D E D   S U C C E S S F U L L Y !**')
      .setDescription(`
**Timer Extended:** +${additionalMinutes} minutes

**@bidders can now chat again!**

**New End Time:** <t:${newEndTime}:F>


`)
      .addFields(
        { name: '**E X T E N S I O N   D U R A T I O N**', value: `⏱️ **+${additionalMinutes} minutes**`, inline: true },
        { name: '**C H A T   S T A T U S**', value: '💬 **B I D D E R S   E N A B L E D**', inline: true },
        { name: '**A U C T I O N   S T A T U S**', value: '🔥 **L I V E   &   E X T E N D E D**', inline: true }
      )
      .setColor('#00FF00')
      .setFooter({ text: 'Extension Applied • Chat Restored • Professional Service' })
      .setTimestamp();

    await interaction.reply({
      embeds: [extendEmbed],
      ephemeral: false
    });

    db_helpers.addLog.run(interaction.guildId, 'AUCTION_EXTENDED', `Auction ${auctionId} extended by ${additionalMinutes} minutes`, interaction.user.id, auctionId);

  } catch (error) {
    console.error('Error extending auction:', error);
    await interaction.reply({
      content: '❌ Error extending auction. Please try again.',
      ephemeral: true
    });
  }
}

async function handleInfoCommand(interaction) {
  try {
    const channelName = interaction.channel.name;
    if (!channelName.startsWith('auction-')) {
      return await interaction.reply({
        content: '❌ This command can only be used in auction channels.',
        ephemeral: true
      });
    }

    const parts = channelName.split('-');
    const auctionId = parts[parts.length - 1];
    const auction = db_helpers.getAuction.get(auctionId);
    
    if (!auction) {
      return await interaction.reply({
        content: '❌ No auction found in this channel.',
        ephemeral: true
      });
    }

    const bids = db_helpers.getBidsForAuction.all(auctionId);
    const creator = await interaction.guild.members.fetch(auction.creator_id);

    const embed = new EmbedBuilder()
      .setTitle(`📋 Auction Information`)
      .setDescription(`**${auction.item_name}**`)
      .addFields(
        { name: '🆔 Auction ID', value: auction.id.toString(), inline: true },
        { name: '👤 Creator', value: creator.displayName, inline: true },
        { name: '📊 Status', value: auction.status.toUpperCase(), inline: true },
        { name: '💰 Starting Price', value: auction.starting_price || 'Not specified', inline: true },
        { name: '⏱️ Duration', value: `${auction.duration_minutes} minutes`, inline: true },
        { name: '🎯 Total Bids', value: bids.length.toString(), inline: true }
      )
      .setColor('#3498DB')
      .setTimestamp();

    if (auction.description) {
      embed.addFields({ name: '📝 Description', value: auction.description, inline: false });
    }

    if (auction.status === 'active') {
      embed.addFields({ name: '⏰ Ends At', value: `<t:${auction.end_time}:R>`, inline: true });
    }

    await interaction.reply({
      embeds: [embed],
      ephemeral: true
    });

  } catch (error) {
    console.error('Error getting auction info:', error);
    await interaction.reply({
      content: '❌ Error retrieving auction information.',
      ephemeral: true
    });
  }
}

async function handleAddUserCommand(interaction) {
  try {
    // Check permissions
    const settings = db_helpers.getGuildSettings.get(interaction.guildId);
    const hasAdminRole = settings?.admin_role_id && interaction.member.roles.cache.has(settings.admin_role_id);
    const hasAuctioneerRole = interaction.member.roles.cache.has('1402635856216326225');
    const hasAdminPerms = interaction.member.permissions.has('Administrator');
    
    if (!hasAdminRole && !hasAuctioneerRole && !hasAdminPerms) {
      return await interaction.reply({
        content: '❌ You need admin permissions or auctioneer role to add users.',
        ephemeral: true
      });
    }

    const user = interaction.options.getUser('user');
    
    await interaction.channel.permissionOverwrites.edit(user, {
      ViewChannel: true,
      SendMessages: true,
      ReadMessageHistory: true,
      AddReactions: true
    });

    await interaction.reply({
      content: `✅ ${user} has been added to this auction channel.`,
      ephemeral: false
    });

  } catch (error) {
    console.error('Error adding user:', error);
    await interaction.reply({
      content: '❌ Error adding user to channel.',
      ephemeral: true
    });
  }
}

async function handleRemoveUserCommand(interaction) {
  try {
    // Check permissions
    const settings = db_helpers.getGuildSettings.get(interaction.guildId);
    const hasAdminRole = settings?.admin_role_id && interaction.member.roles.cache.has(settings.admin_role_id);
    const hasAuctioneerRole = interaction.member.roles.cache.has('1402635856216326225');
    const hasAdminPerms = interaction.member.permissions.has('Administrator');
    
    if (!hasAdminRole && !hasAuctioneerRole && !hasAdminPerms) {
      return await interaction.reply({
        content: '❌ You need admin permissions or auctioneer role to remove users.',
        ephemeral: true
      });
    }

    const user = interaction.options.getUser('user');
    
    await interaction.channel.permissionOverwrites.edit(user, {
      ViewChannel: false
    });

    await interaction.reply({
      content: `✅ ${user} has been removed from this auction channel.`,
      ephemeral: false
    });

  } catch (error) {
    console.error('Error removing user:', error);
    await interaction.reply({
      content: '❌ Error removing user from channel.',
      ephemeral: true
    });
  }
}

async function handleStatsCommand(interaction) {
  try {
    const channelName = interaction.channel.name;
    if (!channelName.startsWith('auction-')) {
      return await interaction.reply({
        content: '❌ This command can only be used in auction channels.',
        ephemeral: true
      });
    }

    const parts = channelName.split('-');
    const auctionId = parts[parts.length - 1];
    const auction = db_helpers.getAuction.get(auctionId);
    
    if (!auction) {
      return await interaction.reply({
        content: '❌ No auction found in this channel.',
        ephemeral: true
      });
    }

    const bids = db_helpers.getBidsForAuction.all(auctionId);
    
    if (bids.length === 0) {
      return await interaction.reply({
        content: '📊 No bids have been placed yet.',
        ephemeral: true
      });
    }

    // Sort bids by amount (highest first)
    bids.sort((a, b) => parseFloat(b.amount) - parseFloat(a.amount));
    
    const topBids = bids.slice(0, 5).map((bid, index) => {
      return `${index + 1}. **${bid.amount}** - <@${bid.user_id}>`;
    }).join('\n');

    const embed = new EmbedBuilder()
      .setTitle('📊 Auction Statistics')
      .addFields(
        { name: '🎯 Total Bids', value: bids.length.toString(), inline: true },
        { name: '💰 Highest Bid', value: bids[0].amount, inline: true },
        { name: '👥 Unique Bidders', value: new Set(bids.map(b => b.user_id)).size.toString(), inline: true },
        { name: '🏆 Top 5 Bids', value: topBids, inline: false }
      )
      .setColor('#E74C3C')
      .setTimestamp();

    await interaction.reply({
      embeds: [embed],
      ephemeral: true
    });

  } catch (error) {
    console.error('Error getting auction stats:', error);
    await interaction.reply({
      content: '❌ Error retrieving auction statistics.',
      ephemeral: true
    });
  }
}

async function handlePauseCommand(interaction) {
  try {
    // Check permissions
    const settings = db_helpers.getGuildSettings.get(interaction.guildId);
    const hasAdminRole = settings?.admin_role_id && interaction.member.roles.cache.has(settings.admin_role_id);
    const hasAuctioneerRole = interaction.member.roles.cache.has('1402635856216326225');
    const hasAdminPerms = interaction.member.permissions.has('Administrator');
    
    if (!hasAdminRole && !hasAuctioneerRole && !hasAdminPerms) {
      return await interaction.reply({
        content: '❌ You need admin permissions or auctioneer role to pause auctions.',
        ephemeral: true
      });
    }

    const channelName = interaction.channel.name;
    if (!channelName.startsWith('auction-')) {
      return await interaction.reply({
        content: '❌ This command can only be used in auction channels.',
        ephemeral: true
      });
    }

    const parts = channelName.split('-');
    const auctionId = parts[parts.length - 1];
    const auction = db_helpers.getAuction.get(auctionId);
    
    if (!auction || auction.status !== 'active') {
      return await interaction.reply({
        content: '❌ No active auction found to pause.',
        ephemeral: true
      });
    }

    // Update status to paused (we'll use 'pending' status to represent paused)
    db_helpers.updateAuctionStatus.run('pending', auction.started_at, auction.end_time, auctionId);

    await interaction.reply({
      content: '⏸️ **Auction Paused** - Bidding is temporarily suspended.',
      ephemeral: false
    });

    db_helpers.addLog.run(interaction.guildId, 'AUCTION_PAUSED', `Auction ${auctionId} paused`, interaction.user.id, auctionId);

  } catch (error) {
    console.error('Error pausing auction:', error);
    await interaction.reply({
      content: '❌ Error pausing auction.',
      ephemeral: true
    });
  }
}

async function handleResumeCommand(interaction) {
  try {
    // Check permissions
    const settings = db_helpers.getGuildSettings.get(interaction.guildId);
    const hasAdminRole = settings?.admin_role_id && interaction.member.roles.cache.has(settings.admin_role_id);
    const hasAuctioneerRole = interaction.member.roles.cache.has('1402635856216326225');
    const hasAdminPerms = interaction.member.permissions.has('Administrator');
    
    if (!hasAdminRole && !hasAuctioneerRole && !hasAdminPerms) {
      return await interaction.reply({
        content: '❌ You need admin permissions or auctioneer role to resume auctions.',
        ephemeral: true
      });
    }

    const channelName = interaction.channel.name;
    if (!channelName.startsWith('auction-')) {
      return await interaction.reply({
        content: '❌ This command can only be used in auction channels.',
        ephemeral: true
      });
    }

    const parts = channelName.split('-');
    const auctionId = parts[parts.length - 1];
    const auction = db_helpers.getAuction.get(auctionId);
    
    if (!auction || auction.status !== 'pending') {
      return await interaction.reply({
        content: '❌ No paused auction found to resume.',
        ephemeral: true
      });
    }

    // Resume auction (set status back to active)
    db_helpers.updateAuctionStatus.run('active', auction.started_at, auction.end_time, auctionId);

    await interaction.reply({
      content: '▶️ **Auction Resumed** - Bidding is now active again!',
      ephemeral: false
    });

    db_helpers.addLog.run(interaction.guildId, 'AUCTION_RESUMED', `Auction ${auctionId} resumed`, interaction.user.id, auctionId);

  } catch (error) {
    console.error('Error resuming auction:', error);
    await interaction.reply({
      content: '❌ Error resuming auction.',
      ephemeral: true
    });
  }
}

module.exports = { commands, handleSlashCommand };