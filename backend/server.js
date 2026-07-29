const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const roadmapRoutes = require('./routes/roadmap');

// Load environment variables from .env file
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// ─── Middleware ────────────────────────────────────────────

// Enable CORS for frontend requests (allow all origins for development)
app.use(cors({
  methods: ['GET', 'POST'],
  allowedHeaders: ['Content-Type']
}));

// Parse JSON request bodies
app.use(express.json({ limit: '1mb' }));

// ─── Routes ───────────────────────────────────────────────

// Health check endpoint
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Roadmap generation routes
app.use('/api', roadmapRoutes);

// ─── 404 Handler ──────────────────────────────────────────

app.use((_req, res) => {
  res.status(404).json({ success: false, error: 'Endpoint not found.' });
});

// ─── Global Error Handler ─────────────────────────────────

app.use((err, _req, res, _next) => {
  console.error('Unhandled server error:', err);
  res.status(500).json({ success: false, error: 'Internal server error.' });
});

// ─── Start Server ─────────────────────────────────────────

app.listen(PORT, () => {
  console.log(`🚀 RoadMap AI Backend running at http://localhost:${PORT}`);
  console.log(`📡 API endpoint: POST http://localhost:${PORT}/api/generate-roadmap`);
});
