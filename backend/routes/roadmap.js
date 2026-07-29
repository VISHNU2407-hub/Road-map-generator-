const express = require('express');
const router = express.Router();
const { generateRoadmapHandler } = require('../controllers/roadmapController');

// POST /api/generate-roadmap - Generate a learning roadmap
router.post('/generate-roadmap', generateRoadmapHandler);

module.exports = router;
