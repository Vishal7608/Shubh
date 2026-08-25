import express from 'express';
import mongoose from 'mongoose';
import { PricingModel } from '../models/Pricing.js';
import { DEFAULT_PRICING_SETTINGS } from '../../src/utils/caseRules.js';

const router = express.Router();

let memoryPricing = { ...DEFAULT_PRICING_SETTINGS };

// GET current pricing settings
router.get('/', async (req, res) => {
  try {
    if (mongoose.connection.readyState === 1) {
      let doc = await PricingModel.findOne().lean();
      if (!doc) {
        doc = await PricingModel.create(DEFAULT_PRICING_SETTINGS);
      }
      return res.json(doc);
    }
  } catch (err) {
    console.warn('MongoDB pricing query fallback:', err.message);
  }

  return res.json(memoryPricing);
});

// POST or PUT update pricing settings
router.post('/', async (req, res) => {
  const newPricing = req.body;
  try {
    if (mongoose.connection.readyState === 1) {
      const updated = await PricingModel.findOneAndUpdate(
        {},
        newPricing,
        { upsert: true, new: true }
      );
      memoryPricing = { ...newPricing };
      return res.json(updated);
    }
  } catch (err) {
    console.warn('MongoDB pricing update fallback:', err.message);
  }

  memoryPricing = { ...newPricing };
  return res.json(memoryPricing);
});

export { router as pricingRouter };
