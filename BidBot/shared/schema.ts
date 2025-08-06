import { integer, text, sqliteTable } from 'drizzle-orm/sqlite-core';
import { createInsertSchema } from 'drizzle-zod';
import { z } from 'zod';

// Existing auction tables from the bot
export const auctions = sqliteTable('auctions', {
  id: integer('id').primaryKey(),
  guildId: text('guild_id').notNull(),
  creatorId: text('creator_id').notNull(),
  channelId: text('channel_id'),
  itemName: text('item_name').notNull(),
  description: text('description'),
  startingPrice: text('starting_price'),
  status: text('status').default('pending'),
  durationMinutes: integer('duration_minutes').default(10),
  startedAt: integer('started_at'),
  endedAt: integer('ended_at'),
  winnerId: text('winner_id'),
  winningBid: text('winning_bid'),
  transactionChannelId: text('transaction_channel_id'),
  createdAt: integer('created_at')
});

export const guildSettings = sqliteTable('guild_settings', {
  guildId: text('guild_id').primaryKey(),
  adminRoleId: text('admin_role_id'),
  bidderRoleId: text('bidder_role_id'),
  logChannelId: text('log_channel_id'),
  auctionCategoryId: text('auction_category_id'),
  transactionCategoryId: text('transaction_category_id'),
  createdAt: integer('created_at')
});

// New dashboard configuration tables
export const dashboardConfigs = sqliteTable('dashboard_configs', {
  id: integer('id').primaryKey(),
  guildId: text('guild_id').notNull(),
  name: text('name').notNull(),
  type: text('type').notNull(), // 'auction_panel' or 'ticket_panel'
  title: text('title').notNull(),
  description: text('description').notNull(),
  color: text('color').default('#8B0000'),
  buttonText: text('button_text').notNull(),
  buttonStyle: text('button_style').default('Danger'), // Primary, Secondary, Success, Danger
  thumbnailUrl: text('thumbnail_url'),
  footerText: text('footer_text'),
  fields: text('fields'), // JSON string for embed fields
  isActive: integer('is_active').default(1),
  createdAt: integer('created_at')
});

export const embedTemplates = sqliteTable('embed_templates', {
  id: integer('id').primaryKey(),
  guildId: text('guild_id').notNull(),
  name: text('name').notNull(),
  type: text('type').notNull(), // 'auction_create', 'auction_live', 'transaction', etc.
  title: text('title').notNull(),
  description: text('description').notNull(),
  color: text('color').default('#8B0000'),
  thumbnailUrl: text('thumbnail_url'),
  footerText: text('footer_text'),
  fields: text('fields'), // JSON string for embed fields
  isDefault: integer('is_default').default(0),
  createdAt: integer('created_at')
});

export const roleConfigs = sqliteTable('role_configs', {
  id: integer('id').primaryKey(),
  guildId: text('guild_id').notNull(),
  name: text('name').notNull(),
  roleId: text('role_id').notNull(),
  autoAssign: integer('auto_assign').default(0), // Auto-assign on certain actions
  permissions: text('permissions'), // JSON string for custom permissions
  createdAt: integer('created_at')
});

// Insert schemas
export const insertDashboardConfigSchema = createInsertSchema(dashboardConfigs).omit({
  id: true,
  createdAt: true
});

export const insertEmbedTemplateSchema = createInsertSchema(embedTemplates).omit({
  id: true,
  createdAt: true
});

export const insertRoleConfigSchema = createInsertSchema(roleConfigs).omit({
  id: true,
  createdAt: true
});

export const insertGuildSettingsSchema = createInsertSchema(guildSettings).omit({
  createdAt: true
});

// Types
export type DashboardConfig = typeof dashboardConfigs.$inferSelect;
export type InsertDashboardConfig = z.infer<typeof insertDashboardConfigSchema>;

export type EmbedTemplate = typeof embedTemplates.$inferSelect;
export type InsertEmbedTemplate = z.infer<typeof insertEmbedTemplateSchema>;

export type RoleConfig = typeof roleConfigs.$inferSelect;
export type InsertRoleConfig = z.infer<typeof insertRoleConfigSchema>;

export type GuildSettings = typeof guildSettings.$inferSelect;
export type InsertGuildSettings = z.infer<typeof insertGuildSettingsSchema>;

export type Auction = typeof auctions.$inferSelect;

// Validation schemas
export const embedFieldSchema = z.object({
  name: z.string().min(1).max(256),
  value: z.string().min(1).max(1024),
  inline: z.boolean().default(false)
});

export const dashboardConfigFormSchema = insertDashboardConfigSchema.extend({
  fields: z.array(embedFieldSchema).optional()
});

export const embedTemplateFormSchema = insertEmbedTemplateSchema.extend({
  fields: z.array(embedFieldSchema).optional()
});