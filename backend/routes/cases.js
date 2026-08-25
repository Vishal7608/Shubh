import express from 'express';
import mongoose from 'mongoose';
import { CaseModel } from '../models/Case.js';
import { INITIAL_CASES } from '../../src/data/initialCases.js';

const router = express.Router();

// Memory store for hybrid fallback
let memoryCases = [...INITIAL_CASES];

// GET all cases
router.get('/', async (req, res) => {
  try {
    if (mongoose.connection.readyState === 1) {
      let cases = await CaseModel.find().sort({ createdAt: -1 }).lean();
      if (!cases || cases.length === 0) {
        // Seed initial data to MongoDB
        await CaseModel.insertMany(INITIAL_CASES);
        cases = await CaseModel.find().sort({ createdAt: -1 }).lean();
      }
      return res.json(cases);
    }
  } catch (err) {
    console.warn('MongoDB query fallback to memory:', err.message);
  }
  return res.json(memoryCases);
});

// GET single case by ID
router.get('/:id', async (req, res) => {
  const { id } = req.params;
  try {
    if (mongoose.connection.readyState === 1) {
      const found = await CaseModel.findOne({ id }).lean();
      if (found) return res.json(found);
    }
  } catch (err) {
    console.warn('MongoDB query fallback to memory:', err.message);
  }

  const inMem = memoryCases.find((c) => c.id === id);
  if (inMem) return res.json(inMem);
  return res.status(404).json({ error: 'Case not found' });
});

// POST create new case
router.post('/', async (req, res) => {
  const newCaseData = req.body;
  if (!newCaseData || !newCaseData.id) {
    return res.status(400).json({ error: 'Invalid case data: Case ID is required' });
  }

  try {
    if (mongoose.connection.readyState === 1) {
      const created = await CaseModel.findOneAndUpdate(
        { id: newCaseData.id },
        newCaseData,
        { upsert: true, new: true }
      );
      memoryCases = [newCaseData, ...memoryCases.filter((c) => c.id !== newCaseData.id)];
      return res.status(201).json(created);
    }
  } catch (err) {
    console.warn('MongoDB create fallback to memory:', err.message);
  }

  memoryCases = [newCaseData, ...memoryCases.filter((c) => c.id !== newCaseData.id)];
  return res.status(201).json(newCaseData);
});

// PUT update case
router.put('/:id', async (req, res) => {
  const { id } = req.params;
  const updatedData = req.body;

  try {
    if (mongoose.connection.readyState === 1) {
      const updated = await CaseModel.findOneAndUpdate(
        { id },
        updatedData,
        { new: true, upsert: true }
      );
      memoryCases = memoryCases.map((c) => (c.id === id ? updatedData : c));
      return res.json(updated);
    }
  } catch (err) {
    console.warn('MongoDB update fallback to memory:', err.message);
  }

  memoryCases = memoryCases.map((c) => (c.id === id ? updatedData : c));
  return res.json(updatedData);
});

// DELETE case
router.delete('/:id', async (req, res) => {
  const { id } = req.params;
  try {
    if (mongoose.connection.readyState === 1) {
      await CaseModel.deleteOne({ id });
    }
  } catch (err) {
    console.warn('MongoDB delete fallback to memory:', err.message);
  }

  memoryCases = memoryCases.filter((c) => c.id !== id);
  return res.json({ success: true, message: `Case ${id} deleted` });
});

export { router as casesRouter };
