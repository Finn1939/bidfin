// Security validation and audit functions for auction bot
const { db_helpers } = require('./database');

class SecurityValidation {
  
  // Check if user has required permissions for action
  static hasPermission(interaction, requiredRoles = []) {
    const settings = db_helpers.getGuildSettings.get(interaction.guildId);
    const member = interaction.member;
    
    // Administrator permission always allowed
    if (member.permissions.has('Administrator')) {
      return { allowed: true, reason: 'Administrator permission' };
    }
    
    // Check configured admin role
    if (settings?.admin_role_id && member.roles.cache.has(settings.admin_role_id)) {
      return { allowed: true, reason: 'Admin role' };
    }
    
    // Check auctioneer role (hardcoded for now)
    if (member.roles.cache.has('1402635856216326225')) {
      return { allowed: true, reason: 'Auctioneer role' };
    }
    
    // Check if any of the required roles match
    for (const roleId of requiredRoles) {
      if (member.roles.cache.has(roleId)) {
        return { allowed: true, reason: `Required role: ${roleId}` };
      }
    }
    
    return { allowed: false, reason: 'Insufficient permissions' };
  }
  
  // Validate auction data integrity
  static validateAuction(auctionData) {
    const errors = [];
    
    if (!auctionData.item_name || auctionData.item_name.trim().length === 0) {
      errors.push('Item name is required');
    }
    
    if (auctionData.item_name && auctionData.item_name.length > 100) {
      errors.push('Item name too long (max 100 characters)');
    }
    
    if (auctionData.description && auctionData.description.length > 1000) {
      errors.push('Description too long (max 1000 characters)');
    }
    
    if (auctionData.duration_minutes && (auctionData.duration_minutes < 1 || auctionData.duration_minutes > 1440)) {
      errors.push('Duration must be between 1 and 1440 minutes');
    }
    
    // Sanitize item name for channel creation
    const sanitizedName = auctionData.item_name.toLowerCase().replace(/[^a-z0-9]/g, '-').substring(0, 50);
    if (sanitizedName.length < 3) {
      errors.push('Item name too short after sanitization');
    }
    
    return {
      valid: errors.length === 0,
      errors,
      sanitizedName
    };
  }
  
  // Validate bid amount
  static validateBid(amount, auction, previousBids = []) {
    const errors = [];
    
    // Check if amount is a valid number
    const bidAmount = parseFloat(amount);
    if (isNaN(bidAmount) || bidAmount <= 0) {
      errors.push('Bid amount must be a positive number');
    }
    
    // Check if auction is active
    if (auction.status !== 'active') {
      errors.push('Auction is not active');
    }
    
    // Check if auction has ended
    if (auction.end_time && Date.now() / 1000 > auction.end_time) {
      errors.push('Auction has ended');
    }
    
    // Check if bid is higher than starting price (if set)
    if (auction.starting_price) {
      const startingPrice = parseFloat(auction.starting_price);
      if (!isNaN(startingPrice) && bidAmount <= startingPrice) {
        errors.push(`Bid must be higher than starting price: ${auction.starting_price}`);
      }
    }
    
    // Check if bid is higher than current highest bid
    if (previousBids.length > 0) {
      const highestBid = Math.max(...previousBids.map(bid => parseFloat(bid.amount)));
      if (bidAmount <= highestBid) {
        errors.push(`Bid must be higher than current highest bid: ${highestBid}`);
      }
    }
    
    // Check for reasonable bid limits (prevent astronomical bids)
    if (bidAmount > 999999999) {
      errors.push('Bid amount exceeds maximum limit');
    }
    
    return {
      valid: errors.length === 0,
      errors,
      amount: bidAmount
    };
  }
  
  // Check for potential abuse patterns
  static detectAbusePatterns(userId, auctionId, action = 'bid') {
    const warnings = [];
    
    // Check rapid bidding (more than 10 bids in 60 seconds)
    const recentBids = db_helpers.getBidsForUser.all(auctionId, userId)
      .filter(bid => (Date.now() / 1000) - bid.timestamp < 60);
    
    if (recentBids.length > 10) {
      warnings.push('Rapid bidding detected');
    }
    
    // Check bid sniping (bidding in last 30 seconds repeatedly)
    const auction = db_helpers.getAuction.get(auctionId);
    if (auction && auction.end_time) {
      const timeUntilEnd = auction.end_time - (Date.now() / 1000);
      const lastMinuteBids = recentBids.filter(bid => 
        auction.end_time - bid.timestamp < 30
      );
      
      if (timeUntilEnd < 30 && lastMinuteBids.length > 5) {
        warnings.push('Potential bid sniping detected');
      }
    }
    
    return warnings;
  }
  
  // Rate limiting check
  static checkRateLimit(userId, action, timeWindow = 60, maxActions = 10) {
    // This would ideally use Redis or similar, but for now use simple in-memory tracking
    if (!this.rateLimitCache) {
      this.rateLimitCache = new Map();
    }
    
    const key = `${userId}-${action}`;
    const now = Date.now();
    const windowStart = now - (timeWindow * 1000);
    
    // Get or create user action history
    let actions = this.rateLimitCache.get(key) || [];
    
    // Filter to only actions within the time window
    actions = actions.filter(timestamp => timestamp > windowStart);
    
    // Check if limit exceeded
    if (actions.length >= maxActions) {
      return {
        limited: true,
        resetTime: Math.ceil((actions[0] + (timeWindow * 1000) - now) / 1000)
      };
    }
    
    // Add current action
    actions.push(now);
    this.rateLimitCache.set(key, actions);
    
    return { limited: false };
  }
  
  // Audit log function
  static auditLog(guildId, action, details, userId, auctionId = null, severity = 'INFO') {
    try {
      // Add to database logs
      db_helpers.addLog.run(guildId, action, details, userId, auctionId);
      
      // For high-severity events, also log to console
      if (severity === 'WARNING' || severity === 'ERROR') {
        console.log(`[AUDIT-${severity}] Guild: ${guildId} | User: ${userId} | Action: ${action} | Details: ${details}`);
      }
    } catch (error) {
      console.error('Failed to write audit log:', error);
    }
  }
  
  // Clean up rate limit cache periodically
  static cleanupRateLimit() {
    if (!this.rateLimitCache) return;
    
    const now = Date.now();
    const oneHourAgo = now - (60 * 60 * 1000);
    
    for (const [key, actions] of this.rateLimitCache.entries()) {
      const recentActions = actions.filter(timestamp => timestamp > oneHourAgo);
      if (recentActions.length === 0) {
        this.rateLimitCache.delete(key);
      } else {
        this.rateLimitCache.set(key, recentActions);
      }
    }
  }
}

// Clean up rate limit cache every 10 minutes
setInterval(() => {
  SecurityValidation.cleanupRateLimit();
}, 10 * 60 * 1000);

module.exports = { SecurityValidation };