const mongoose = require('mongoose');

const MODEL_REGISTRY = {
  Farm: () => require('../modules/farms/farm.model'),
  Harvest: () => require('../modules/harvests/harvest.model'),
  WaterLog: () => require('../modules/water/waterLog.model'),
  IoTDevice: () => require('../modules/iot/iotDevice.model'),
  HarvestLot: () => require('../modules/traceability/harvestLot.model'),
  BuyerDemand: () => require('../modules/demands/buyerDemand.model'),
  ResearchNote: () => require('../modules/research/researchNote.model'),
  PlantScan: () => require('../modules/scanner/plantScan.model'),
  Product: () => require('../models/Product'),
  Order: () => require('../models/Order'),
};

/**
 * Enforces server-verified resource ownership permissions after JWT authentication.
 * Attaches the loaded document to `req.resource` for downstream handlers.
 */
function verifyResourceOwnership(modelName, ownerField = 'farmer') {
  return async (req, res, next) => {
    try {
      if (!req.user || !req.user.id) {
        return res.status(401).json({ error: 'Authentication required' });
      }

      const resourceId = req.params.id;
      if (!mongoose.isValidObjectId(resourceId)) {
        return res.status(400).json({ error: 'Valid resource ID is required' });
      }

      const loadModel = MODEL_REGISTRY[modelName];
      if (!loadModel) {
        return res.status(500).json({ error: `Unsupported resource type: ${modelName}` });
      }

      const Model = loadModel();
      const resource = await Model.findById(resourceId);
      if (!resource) {
        return res.status(404).json({ error: 'Resource not found' });
      }

      req.resource = resource;
      if (req.user.role === 'admin') {
        return next();
      }

      const ownerId = resource[ownerField];
      if (!ownerId || String(ownerId) !== String(req.user.id)) {
        return res.status(403).json({ error: 'Access denied: you do not own this resource' });
      }

      return next();
    } catch (err) {
      console.error('[authorize-error]', err.message);
      return res.status(500).json({ error: 'Authorization check failed' });
    }
  };
}

module.exports = { verifyResourceOwnership };
