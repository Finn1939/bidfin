const Database = require('better-sqlite3');
const path = require('path');

// Initialize database
const db = new Database(path.join(__dirname, 'auction_bot.db'));

// Enable foreign keys
db.pragma('foreign_keys = ON');

// Create tables
db.exec(`
  CREATE TABLE IF NOT EXISTS auctions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    guild_id TEXT NOT NULL,
    creator_id TEXT NOT NULL,
    channel_id TEXT,
    item_name TEXT NOT NULL,
    description TEXT,
    starting_price TEXT,
    status TEXT DEFAULT 'pending',
    duration_minutes INTEGER DEFAULT 10,
    started_at INTEGER,
    ended_at INTEGER,
    winner_id TEXT,
    winning_bid TEXT,
    transaction_channel_id TEXT,
    created_at INTEGER DEFAULT (strftime('%s', 'now'))
  );

  CREATE TABLE IF NOT EXISTS bids (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    auction_id INTEGER NOT NULL,
    user_id TEXT NOT NULL,
    amount TEXT NOT NULL,
    timestamp INTEGER DEFAULT (strftime('%s', 'now')),
    FOREIGN KEY (auction_id) REFERENCES auctions(id)
  );

  CREATE TABLE IF NOT EXISTS logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    guild_id TEXT NOT NULL,
    action TEXT NOT NULL,
    details TEXT,
    user_id TEXT,
    auction_id INTEGER,
    timestamp INTEGER DEFAULT (strftime('%s', 'now'))
  );

  CREATE TABLE IF NOT EXISTS guild_settings (
    guild_id TEXT PRIMARY KEY,
    admin_role_id TEXT,
    bidder_role_id TEXT,
    log_channel_id TEXT,
    auction_category_id TEXT,
    transaction_category_id TEXT,
    created_at INTEGER DEFAULT (strftime('%s', 'now'))
  );
`);

// Database helper functions
const db_helpers = {
  // Auction functions
  createAuction: db.prepare(`
    INSERT INTO auctions (guild_id, creator_id, item_name, description, starting_price, duration_minutes)
    VALUES (?, ?, ?, ?, ?, ?)
  `),

  getAuction: db.prepare('SELECT * FROM auctions WHERE id = ?'),
  
  getAuctionByChannel: db.prepare('SELECT * FROM auctions WHERE channel_id = ?'),
  
  updateAuctionStatus: db.prepare('UPDATE auctions SET status = ?, started_at = ?, ended_at = ? WHERE id = ?'),
  
  updateAuctionChannel: db.prepare('UPDATE auctions SET channel_id = ? WHERE id = ?'),
  
  setAuctionWinner: db.prepare('UPDATE auctions SET winner_id = ?, winning_bid = ?, transaction_channel_id = ? WHERE id = ?'),

  getActiveAuctions: db.prepare('SELECT * FROM auctions WHERE status = ?'),

  // Bid functions
  addBid: db.prepare('INSERT INTO bids (auction_id, user_id, amount) VALUES (?, ?, ?)'),
  
  getBidsForAuction: db.prepare('SELECT * FROM bids WHERE auction_id = ? ORDER BY timestamp DESC'),
  
  getBidsForUser: db.prepare('SELECT * FROM bids WHERE auction_id = ? AND user_id = ? ORDER BY timestamp DESC'),
  
  getHighestBid: db.prepare(`
    SELECT * FROM bids WHERE auction_id = ? 
    ORDER BY CAST(amount AS REAL) DESC, timestamp ASC LIMIT 1
  `),

  // Log functions
  addLog: db.prepare('INSERT INTO logs (guild_id, action, details, user_id, auction_id) VALUES (?, ?, ?, ?, ?)'),
  
  getLogs: db.prepare('SELECT * FROM logs WHERE guild_id = ? ORDER BY timestamp DESC LIMIT ?'),

  // Guild settings
  getGuildSettings: db.prepare('SELECT * FROM guild_settings WHERE guild_id = ?'),
  
  updateGuildSettings: db.prepare(`
    INSERT OR REPLACE INTO guild_settings 
    (guild_id, admin_role_id, bidder_role_id, log_channel_id, auction_category_id, transaction_category_id)
    VALUES (?, ?, ?, ?, ?, ?)
  `)
};

module.exports = { db, db_helpers };