const Database = require('better-sqlite3');
const path = require('path');

// Database initialization
const db = new Database(path.join(__dirname, '..', 'auction_bot.db'));

// Enable foreign keys
db.pragma('foreign_keys = ON');

// Initialize tables for dashboard
const initTables = () => {
  // Dashboard configurations table
  db.exec(`
    CREATE TABLE IF NOT EXISTS dashboard_configs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      guild_id TEXT NOT NULL,
      name TEXT NOT NULL,
      type TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT,
      color TEXT DEFAULT '#8B0000',
      button_text TEXT NOT NULL,
      button_style TEXT DEFAULT 'Danger',
      thumbnail_url TEXT,
      footer_text TEXT,
      fields TEXT DEFAULT '[]',
      is_active INTEGER DEFAULT 1,
      created_at INTEGER DEFAULT (unixepoch())
    )
  `);

  // Embed templates table
  db.exec(`
    CREATE TABLE IF NOT EXISTS embed_templates (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      guild_id TEXT NOT NULL,
      name TEXT NOT NULL,
      type TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT,
      color TEXT DEFAULT '#8B0000',
      thumbnail_url TEXT,
      footer_text TEXT,
      fields TEXT DEFAULT '[]',
      is_default INTEGER DEFAULT 0,
      created_at INTEGER DEFAULT (unixepoch())
    )
  `);

  // Role configurations table
  db.exec(`
    CREATE TABLE IF NOT EXISTS role_configs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      guild_id TEXT NOT NULL,
      name TEXT NOT NULL,
      role_id TEXT NOT NULL,
      auto_assign INTEGER DEFAULT 0,
      permissions TEXT DEFAULT '[]',
      created_at INTEGER DEFAULT (unixepoch())
    )
  `);

  // Guild settings table
  db.exec(`
    CREATE TABLE IF NOT EXISTS guild_settings (
      guild_id TEXT PRIMARY KEY,
      admin_role_id TEXT,
      bidder_role_id TEXT,
      log_channel_id TEXT,
      auction_category_id TEXT,
      transaction_category_id TEXT,
      updated_at INTEGER DEFAULT (unixepoch())
    )
  `);

  console.log('Dashboard tables initialized');
};

// Initialize tables on startup
initTables();

// Storage interface implementation
const storage = {
  // Dashboard Configurations
  getDashboardConfigs: (guildId) => {
    const stmt = db.prepare('SELECT * FROM dashboard_configs WHERE guild_id = ? ORDER BY created_at DESC');
    return stmt.all(guildId);
  },

  createDashboardConfig: (data) => {
    const stmt = db.prepare(`
      INSERT INTO dashboard_configs (guild_id, name, type, title, description, color, button_text, button_style, thumbnail_url, footer_text, fields, is_active)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const result = stmt.run(
      data.guildId, data.name, data.type, data.title, data.description,
      data.color, data.buttonText, data.buttonStyle, data.thumbnailUrl,
      data.footerText, JSON.stringify(data.fields || []), data.isActive || 1
    );
    return { id: result.lastInsertRowid, ...data };
  },

  updateDashboardConfig: (id, data) => {
    const stmt = db.prepare(`
      UPDATE dashboard_configs 
      SET name = ?, type = ?, title = ?, description = ?, color = ?, button_text = ?, 
          button_style = ?, thumbnail_url = ?, footer_text = ?, fields = ?, is_active = ?
      WHERE id = ?
    `);
    stmt.run(
      data.name, data.type, data.title, data.description, data.color,
      data.buttonText, data.buttonStyle, data.thumbnailUrl, data.footerText,
      JSON.stringify(data.fields || []), data.isActive, id
    );
    return { id, ...data };
  },

  deleteDashboardConfig: (id) => {
    const stmt = db.prepare('DELETE FROM dashboard_configs WHERE id = ?');
    stmt.run(id);
  },

  // Embed Templates
  getEmbedTemplates: (guildId) => {
    const stmt = db.prepare('SELECT * FROM embed_templates WHERE guild_id = ? ORDER BY created_at DESC');
    return stmt.all(guildId);
  },

  createEmbedTemplate: (data) => {
    const stmt = db.prepare(`
      INSERT INTO embed_templates (guild_id, name, type, title, description, color, thumbnail_url, footer_text, fields, is_default)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const result = stmt.run(
      data.guildId, data.name, data.type, data.title, data.description,
      data.color, data.thumbnailUrl, data.footerText,
      JSON.stringify(data.fields || []), data.isDefault || 0
    );
    return { id: result.lastInsertRowid, ...data };
  },

  updateEmbedTemplate: (id, data) => {
    const stmt = db.prepare(`
      UPDATE embed_templates 
      SET name = ?, type = ?, title = ?, description = ?, color = ?, thumbnail_url = ?, footer_text = ?, fields = ?, is_default = ?
      WHERE id = ?
    `);
    stmt.run(
      data.name, data.type, data.title, data.description, data.color,
      data.thumbnailUrl, data.footerText, JSON.stringify(data.fields || []),
      data.isDefault, id
    );
    return { id, ...data };
  },

  deleteEmbedTemplate: (id) => {
    const stmt = db.prepare('DELETE FROM embed_templates WHERE id = ?');
    stmt.run(id);
  },

  // Role Configurations
  getRoleConfigs: (guildId) => {
    const stmt = db.prepare('SELECT * FROM role_configs WHERE guild_id = ? ORDER BY created_at DESC');
    return stmt.all(guildId);
  },

  createRoleConfig: (data) => {
    const stmt = db.prepare(`
      INSERT INTO role_configs (guild_id, name, role_id, auto_assign, permissions)
      VALUES (?, ?, ?, ?, ?)
    `);
    const result = stmt.run(
      data.guildId, data.name, data.roleId, data.autoAssign || 0,
      data.permissions || '[]'
    );
    return { id: result.lastInsertRowid, ...data };
  },

  updateRoleConfig: (id, data) => {
    const stmt = db.prepare(`
      UPDATE role_configs 
      SET name = ?, role_id = ?, auto_assign = ?, permissions = ?
      WHERE id = ?
    `);
    stmt.run(data.name, data.roleId, data.autoAssign, data.permissions, id);
    return { id, ...data };
  },

  deleteRoleConfig: (id) => {
    const stmt = db.prepare('DELETE FROM role_configs WHERE id = ?');
    stmt.run(id);
  },

  // Guild Settings
  getGuildSettings: (guildId) => {
    const stmt = db.prepare('SELECT * FROM guild_settings WHERE guild_id = ?');
    return stmt.get(guildId);
  },

  updateGuildSettings: (guildId, data) => {
    const stmt = db.prepare(`
      INSERT OR REPLACE INTO guild_settings 
      (guild_id, admin_role_id, bidder_role_id, log_channel_id, auction_category_id, transaction_category_id, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, unixepoch())
    `);
    stmt.run(
      guildId, data.adminRoleId, data.bidderRoleId, data.logChannelId,
      data.auctionCategoryId, data.transactionCategoryId
    );
    return { guildId, ...data };
  },

  // Auctions (from existing database)
  getAuctions: (guildId) => {
    const stmt = db.prepare('SELECT * FROM auctions WHERE guild_id = ? ORDER BY created_at DESC LIMIT 50');
    return stmt.all(guildId);
  },

  getActiveAuctions: (guildId) => {
    const stmt = db.prepare('SELECT * FROM auctions WHERE guild_id = ? AND status = ? ORDER BY created_at DESC');
    return stmt.all(guildId, 'active');
  }
};

module.exports = { storage, db };