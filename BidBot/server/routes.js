const express = require('express');
const { storage } = require('./storage');
const router = express.Router();

// Dashboard Configurations
router.get('/dashboard-configs/:guildId', async (req, res) => {
  try {
    const configs = await storage.getDashboardConfigs(req.params.guildId);
    res.json(configs);
  } catch (error) {
    console.error('Error fetching dashboard configs:', error);
    res.status(500).json({ error: 'Failed to fetch configurations' });
  }
});

router.post('/dashboard-config', async (req, res) => {
  try {
    const config = await storage.createDashboardConfig(req.body);
    res.status(201).json(config);
  } catch (error) {
    console.error('Error creating dashboard config:', error);
    res.status(500).json({ error: 'Failed to create configuration' });
  }
});

router.put('/dashboard-config/:id', async (req, res) => {
  try {
    const config = await storage.updateDashboardConfig(parseInt(req.params.id), req.body);
    res.json(config);
  } catch (error) {
    console.error('Error updating dashboard config:', error);
    res.status(500).json({ error: 'Failed to update configuration' });
  }
});

router.delete('/dashboard-config/:id', async (req, res) => {
  try {
    await storage.deleteDashboardConfig(parseInt(req.params.id));
    res.status(204).send();
  } catch (error) {
    console.error('Error deleting dashboard config:', error);
    res.status(500).json({ error: 'Failed to delete configuration' });
  }
});

// Embed Templates
router.get('/embed-templates/:guildId', async (req, res) => {
  try {
    const templates = await storage.getEmbedTemplates(req.params.guildId);
    res.json(templates);
  } catch (error) {
    console.error('Error fetching embed templates:', error);
    res.status(500).json({ error: 'Failed to fetch templates' });
  }
});

router.post('/embed-template', async (req, res) => {
  try {
    const template = await storage.createEmbedTemplate(req.body);
    res.status(201).json(template);
  } catch (error) {
    console.error('Error creating embed template:', error);
    res.status(500).json({ error: 'Failed to create template' });
  }
});

router.put('/embed-template/:id', async (req, res) => {
  try {
    const template = await storage.updateEmbedTemplate(parseInt(req.params.id), req.body);
    res.json(template);
  } catch (error) {
    console.error('Error updating embed template:', error);
    res.status(500).json({ error: 'Failed to update template' });
  }
});

router.delete('/embed-template/:id', async (req, res) => {
  try {
    await storage.deleteEmbedTemplate(parseInt(req.params.id));
    res.status(204).send();
  } catch (error) {
    console.error('Error deleting embed template:', error);
    res.status(500).json({ error: 'Failed to delete template' });
  }
});

// Role Configurations
router.get('/role-configs/:guildId', async (req, res) => {
  try {
    const roles = await storage.getRoleConfigs(req.params.guildId);
    res.json(roles);
  } catch (error) {
    console.error('Error fetching role configs:', error);
    res.status(500).json({ error: 'Failed to fetch role configurations' });
  }
});

router.post('/role-config', async (req, res) => {
  try {
    const role = await storage.createRoleConfig(req.body);
    res.status(201).json(role);
  } catch (error) {
    console.error('Error creating role config:', error);
    res.status(500).json({ error: 'Failed to create role configuration' });
  }
});

router.put('/role-config/:id', async (req, res) => {
  try {
    const role = await storage.updateRoleConfig(parseInt(req.params.id), req.body);
    res.json(role);
  } catch (error) {
    console.error('Error updating role config:', error);
    res.status(500).json({ error: 'Failed to update role configuration' });
  }
});

router.delete('/role-config/:id', async (req, res) => {
  try {
    await storage.deleteRoleConfig(parseInt(req.params.id));
    res.status(204).send();
  } catch (error) {
    console.error('Error deleting role config:', error);
    res.status(500).json({ error: 'Failed to delete role configuration' });
  }
});

// Guild Settings
router.get('/guild-settings/:guildId', async (req, res) => {
  try {
    const settings = await storage.getGuildSettings(req.params.guildId);
    res.json(settings);
  } catch (error) {
    console.error('Error fetching guild settings:', error);
    res.status(500).json({ error: 'Failed to fetch guild settings' });
  }
});

router.put('/guild-settings/:guildId', async (req, res) => {
  try {
    const settings = await storage.updateGuildSettings(req.params.guildId, req.body);
    res.json(settings);
  } catch (error) {
    console.error('Error updating guild settings:', error);
    res.status(500).json({ error: 'Failed to update guild settings' });
  }
});

// Auctions
router.get('/auctions/:guildId', async (req, res) => {
  try {
    const auctions = await storage.getAuctions(req.params.guildId);
    res.json(auctions);
  } catch (error) {
    console.error('Error fetching auctions:', error);
    res.status(500).json({ error: 'Failed to fetch auctions' });
  }
});

router.get('/active-auctions/:guildId', async (req, res) => {
  try {
    const auctions = await storage.getActiveAuctions(req.params.guildId);
    res.json(auctions);
  } catch (error) {
    console.error('Error fetching active auctions:', error);
    res.status(500).json({ error: 'Failed to fetch active auctions' });
  }
});

module.exports = router;