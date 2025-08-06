import express from 'express';
import { z } from 'zod';
import { storage } from './storage';
import { 
  insertDashboardConfigSchema, 
  insertEmbedTemplateSchema, 
  insertRoleConfigSchema, 
  insertGuildSettingsSchema,
  dashboardConfigFormSchema,
  embedTemplateFormSchema
} from '@shared/schema';

const router = express.Router();

// Helper function to validate request body
function validateBody<T>(schema: z.ZodSchema<T>) {
  return (req: express.Request, res: express.Response, next: express.NextFunction) => {
    try {
      req.body = schema.parse(req.body);
      next();
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: 'Validation failed', details: error.errors });
      } else {
        res.status(400).json({ error: 'Invalid request body' });
      }
    }
  };
}

// Dashboard Configurations
router.get('/dashboard-configs/:guildId', (req, res) => {
  const { guildId } = req.params;
  const configs = storage.getDashboardConfigs(guildId);
  res.json(configs);
});

router.get('/dashboard-config/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const config = storage.getDashboardConfig(id);
  
  if (!config) {
    return res.status(404).json({ error: 'Configuration not found' });
  }
  
  res.json(config);
});

router.post('/dashboard-config', validateBody(dashboardConfigFormSchema), (req, res) => {
  try {
    const { fields, ...configData } = req.body;
    const config = {
      ...configData,
      fields: fields ? JSON.stringify(fields) : null
    };
    
    const newConfig = storage.createDashboardConfig(config);
    res.json(newConfig);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create configuration' });
  }
});

router.put('/dashboard-config/:id', validateBody(dashboardConfigFormSchema), (req, res) => {
  const id = parseInt(req.params.id);
  const { fields, ...configData } = req.body;
  
  const config = {
    ...configData,
    fields: fields ? JSON.stringify(fields) : null
  };
  
  const updatedConfig = storage.updateDashboardConfig(id, config);
  
  if (!updatedConfig) {
    return res.status(404).json({ error: 'Configuration not found' });
  }
  
  res.json(updatedConfig);
});

router.delete('/dashboard-config/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const deleted = storage.deleteDashboardConfig(id);
  
  if (!deleted) {
    return res.status(404).json({ error: 'Configuration not found' });
  }
  
  res.json({ success: true });
});

// Embed Templates
router.get('/embed-templates/:guildId', (req, res) => {
  const { guildId } = req.params;
  const templates = storage.getEmbedTemplates(guildId);
  res.json(templates);
});

router.get('/embed-template/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const template = storage.getEmbedTemplate(id);
  
  if (!template) {
    return res.status(404).json({ error: 'Template not found' });
  }
  
  res.json(template);
});

router.post('/embed-template', validateBody(embedTemplateFormSchema), (req, res) => {
  try {
    const { fields, ...templateData } = req.body;
    const template = {
      ...templateData,
      fields: fields ? JSON.stringify(fields) : null
    };
    
    const newTemplate = storage.createEmbedTemplate(template);
    res.json(newTemplate);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create template' });
  }
});

router.put('/embed-template/:id', validateBody(embedTemplateFormSchema), (req, res) => {
  const id = parseInt(req.params.id);
  const { fields, ...templateData } = req.body;
  
  const template = {
    ...templateData,
    fields: fields ? JSON.stringify(fields) : null
  };
  
  const updatedTemplate = storage.updateEmbedTemplate(id, template);
  
  if (!updatedTemplate) {
    return res.status(404).json({ error: 'Template not found' });
  }
  
  res.json(updatedTemplate);
});

router.delete('/embed-template/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const deleted = storage.deleteEmbedTemplate(id);
  
  if (!deleted) {
    return res.status(404).json({ error: 'Template not found' });
  }
  
  res.json({ success: true });
});

// Role Configurations
router.get('/role-configs/:guildId', (req, res) => {
  const { guildId } = req.params;
  const configs = storage.getRoleConfigs(guildId);
  res.json(configs);
});

router.get('/role-config/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const config = storage.getRoleConfig(id);
  
  if (!config) {
    return res.status(404).json({ error: 'Role configuration not found' });
  }
  
  res.json(config);
});

router.post('/role-config', validateBody(insertRoleConfigSchema), (req, res) => {
  try {
    const newConfig = storage.createRoleConfig(req.body);
    res.json(newConfig);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create role configuration' });
  }
});

router.put('/role-config/:id', validateBody(insertRoleConfigSchema.partial()), (req, res) => {
  const id = parseInt(req.params.id);
  const updatedConfig = storage.updateRoleConfig(id, req.body);
  
  if (!updatedConfig) {
    return res.status(404).json({ error: 'Role configuration not found' });
  }
  
  res.json(updatedConfig);
});

router.delete('/role-config/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const deleted = storage.deleteRoleConfig(id);
  
  if (!deleted) {
    return res.status(404).json({ error: 'Role configuration not found' });
  }
  
  res.json({ success: true });
});

// Guild Settings
router.get('/guild-settings/:guildId', (req, res) => {
  const { guildId } = req.params;
  const settings = storage.getGuildSettings(guildId);
  
  if (!settings) {
    // Return default settings structure
    return res.json({
      guildId,
      adminRoleId: null,
      bidderRoleId: null,
      logChannelId: null,
      auctionCategoryId: null,
      transactionCategoryId: null,
      createdAt: null
    });
  }
  
  res.json(settings);
});

router.put('/guild-settings/:guildId', validateBody(insertGuildSettingsSchema.partial()), (req, res) => {
  const { guildId } = req.params;
  
  try {
    const updatedSettings = storage.updateGuildSettings(guildId, req.body);
    res.json(updatedSettings);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update guild settings' });
  }
});

// Auctions (read-only)
router.get('/auctions/:guildId', (req, res) => {
  const { guildId } = req.params;
  const auctions = storage.getAuctions(guildId);
  res.json(auctions);
});

router.get('/active-auctions/:guildId', (req, res) => {
  const { guildId } = req.params;
  const auctions = storage.getActiveAuctions(guildId);
  res.json(auctions);
});

router.get('/auction/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const auction = storage.getAuction(id);
  
  if (!auction) {
    return res.status(404).json({ error: 'Auction not found' });
  }
  
  res.json(auction);
});

export default router;