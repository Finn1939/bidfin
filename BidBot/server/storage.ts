import type { DashboardConfig, InsertDashboardConfig, EmbedTemplate, InsertEmbedTemplate, RoleConfig, InsertRoleConfig, GuildSettings, InsertGuildSettings, Auction } from '@shared/schema';

export interface IStorage {
  // Dashboard configurations
  getDashboardConfigs(guildId: string): DashboardConfig[];
  getDashboardConfig(id: number): DashboardConfig | undefined;
  createDashboardConfig(config: InsertDashboardConfig): DashboardConfig;
  updateDashboardConfig(id: number, config: Partial<InsertDashboardConfig>): DashboardConfig | undefined;
  deleteDashboardConfig(id: number): boolean;

  // Embed templates
  getEmbedTemplates(guildId: string): EmbedTemplate[];
  getEmbedTemplate(id: number): EmbedTemplate | undefined;
  getDefaultEmbedTemplate(guildId: string, type: string): EmbedTemplate | undefined;
  createEmbedTemplate(template: InsertEmbedTemplate): EmbedTemplate;
  updateEmbedTemplate(id: number, template: Partial<InsertEmbedTemplate>): EmbedTemplate | undefined;
  deleteEmbedTemplate(id: number): boolean;

  // Role configurations
  getRoleConfigs(guildId: string): RoleConfig[];
  getRoleConfig(id: number): RoleConfig | undefined;
  createRoleConfig(config: InsertRoleConfig): RoleConfig;
  updateRoleConfig(id: number, config: Partial<InsertRoleConfig>): RoleConfig | undefined;
  deleteRoleConfig(id: number): boolean;

  // Guild settings
  getGuildSettings(guildId: string): GuildSettings | undefined;
  updateGuildSettings(guildId: string, settings: Partial<InsertGuildSettings>): GuildSettings;

  // Auctions (read-only for dashboard)
  getAuctions(guildId: string): Auction[];
  getActiveAuctions(guildId: string): Auction[];
  getAuction(id: number): Auction | undefined;
}

// In-memory storage implementation
export class MemStorage implements IStorage {
  private dashboardConfigs: DashboardConfig[] = [];
  private embedTemplates: EmbedTemplate[] = [];
  private roleConfigs: RoleConfig[] = [];
  private guildSettings: GuildSettings[] = [];
  private auctions: Auction[] = [];
  private nextId = 1;

  // Dashboard configurations
  getDashboardConfigs(guildId: string): DashboardConfig[] {
    return this.dashboardConfigs.filter(config => config.guildId === guildId);
  }

  getDashboardConfig(id: number): DashboardConfig | undefined {
    return this.dashboardConfigs.find(config => config.id === id);
  }

  createDashboardConfig(config: InsertDashboardConfig): DashboardConfig {
    const newConfig: DashboardConfig = {
      ...config,
      id: this.nextId++,
      createdAt: Date.now()
    };
    this.dashboardConfigs.push(newConfig);
    return newConfig;
  }

  updateDashboardConfig(id: number, config: Partial<InsertDashboardConfig>): DashboardConfig | undefined {
    const index = this.dashboardConfigs.findIndex(c => c.id === id);
    if (index === -1) return undefined;
    
    this.dashboardConfigs[index] = { ...this.dashboardConfigs[index], ...config };
    return this.dashboardConfigs[index];
  }

  deleteDashboardConfig(id: number): boolean {
    const index = this.dashboardConfigs.findIndex(c => c.id === id);
    if (index === -1) return false;
    
    this.dashboardConfigs.splice(index, 1);
    return true;
  }

  // Embed templates
  getEmbedTemplates(guildId: string): EmbedTemplate[] {
    return this.embedTemplates.filter(template => template.guildId === guildId);
  }

  getEmbedTemplate(id: number): EmbedTemplate | undefined {
    return this.embedTemplates.find(template => template.id === id);
  }

  getDefaultEmbedTemplate(guildId: string, type: string): EmbedTemplate | undefined {
    return this.embedTemplates.find(template => 
      template.guildId === guildId && 
      template.type === type && 
      template.isDefault === 1
    );
  }

  createEmbedTemplate(template: InsertEmbedTemplate): EmbedTemplate {
    const newTemplate: EmbedTemplate = {
      ...template,
      id: this.nextId++,
      createdAt: Date.now()
    };
    this.embedTemplates.push(newTemplate);
    return newTemplate;
  }

  updateEmbedTemplate(id: number, template: Partial<InsertEmbedTemplate>): EmbedTemplate | undefined {
    const index = this.embedTemplates.findIndex(t => t.id === id);
    if (index === -1) return undefined;
    
    this.embedTemplates[index] = { ...this.embedTemplates[index], ...template };
    return this.embedTemplates[index];
  }

  deleteEmbedTemplate(id: number): boolean {
    const index = this.embedTemplates.findIndex(t => t.id === id);
    if (index === -1) return false;
    
    this.embedTemplates.splice(index, 1);
    return true;
  }

  // Role configurations
  getRoleConfigs(guildId: string): RoleConfig[] {
    return this.roleConfigs.filter(config => config.guildId === guildId);
  }

  getRoleConfig(id: number): RoleConfig | undefined {
    return this.roleConfigs.find(config => config.id === id);
  }

  createRoleConfig(config: InsertRoleConfig): RoleConfig {
    const newConfig: RoleConfig = {
      ...config,
      id: this.nextId++,
      createdAt: Date.now()
    };
    this.roleConfigs.push(newConfig);
    return newConfig;
  }

  updateRoleConfig(id: number, config: Partial<InsertRoleConfig>): RoleConfig | undefined {
    const index = this.roleConfigs.findIndex(c => c.id === id);
    if (index === -1) return undefined;
    
    this.roleConfigs[index] = { ...this.roleConfigs[index], ...config };
    return this.roleConfigs[index];
  }

  deleteRoleConfig(id: number): boolean {
    const index = this.roleConfigs.findIndex(c => c.id === id);
    if (index === -1) return false;
    
    this.roleConfigs.splice(index, 1);
    return true;
  }

  // Guild settings
  getGuildSettings(guildId: string): GuildSettings | undefined {
    return this.guildSettings.find(settings => settings.guildId === guildId);
  }

  updateGuildSettings(guildId: string, settings: Partial<InsertGuildSettings>): GuildSettings {
    const index = this.guildSettings.findIndex(s => s.guildId === guildId);
    
    if (index === -1) {
      const newSettings: GuildSettings = {
        guildId,
        adminRoleId: null,
        bidderRoleId: null,
        logChannelId: null,
        auctionCategoryId: null,
        transactionCategoryId: null,
        createdAt: Date.now(),
        ...settings
      };
      this.guildSettings.push(newSettings);
      return newSettings;
    }
    
    this.guildSettings[index] = { ...this.guildSettings[index], ...settings };
    return this.guildSettings[index];
  }

  // Auctions (read-only)
  getAuctions(guildId: string): Auction[] {
    return this.auctions.filter(auction => auction.guildId === guildId);
  }

  getActiveAuctions(guildId: string): Auction[] {
    return this.auctions.filter(auction => 
      auction.guildId === guildId && 
      (auction.status === 'active' || auction.status === 'pending')
    );
  }

  getAuction(id: number): Auction | undefined {
    return this.auctions.find(auction => auction.id === id);
  }
}

export const storage = new MemStorage();