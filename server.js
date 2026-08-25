import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { connectDB } from './backend/config/db.js';
import { casesRouter } from './backend/routes/cases.js';
import { pricingRouter } from './backend/routes/pricing.js';
import { INITIAL_CASES } from './src/data/initialCases.js';
import { CaseModel } from './backend/models/Case.js';
import mongoose from 'mongoose';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
 const PORT = process.env.PORT || 3000;

  // Middlewares
  app.use(cors());
  app.use(express.json());

  // Connect MongoDB in background (non-blocking)
  connectDB().catch((err) => {
    console.warn('MongoDB initial connection attempt:', err.message);
  });

  // API Routes
  app.get('/api/health', (req, res) => {
    res.json({
      status: 'ok',
      database: mongoose.connection.readyState === 1 ? 'connected' : 'hybrid-ready',
      timestamp: new Date().toISOString(),
    });
  });

  app.use('/api/cases', casesRouter);
  app.use('/api/pricing', pricingRouter);

  // Reset API Route
  app.post('/api/reset', async (req, res) => {
    try {
      if (mongoose.connection.readyState === 1) {
        await CaseModel.deleteMany({});
        await CaseModel.insertMany(INITIAL_CASES);
      }
      res.json({ success: true, message: 'Database reset to initial demo state' });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  // Vite middleware in Development mode, Static files in Production mode
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 MERN Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
});
