const { generateRoadmap } = require('../services/nvidiaService');

/**
 * Validates the incoming request body.
 *
 * @param {string} topic - The topic to validate
 * @returns {string|null} Error message or null if valid
 */
function validateTopic(topic) {
  if (!topic || typeof topic !== 'string') {
    return 'Topic is required and must be a string.';
  }

  const trimmed = topic.trim();

  if (trimmed.length === 0) {
    return 'Topic cannot be empty.';
  }

  if (trimmed.length > 200) {
    return 'Topic must be 200 characters or fewer.';
  }

  return null;
}

/**
 * POST /api/generate-roadmap
 * Generates a learning roadmap for the given topic using Groq AI.
 *
 * @param {object} req - Express request object
 * @param {object} res - Express response object
 */
async function generateRoadmapHandler(req, res) {
  const { topic } = req.body;

  // Validate the topic
  const validationError = validateTopic(topic);
  if (validationError) {
    return res.status(400).json({
      success: false,
      error: validationError
    });
  }

  try {
    const roadmapData = await generateRoadmap(topic.trim());

    return res.json({
      success: true,
      data: roadmapData
    });
  } catch (error) {
    console.error('Roadmap generation failed:', error.message);

    // Determine appropriate status code based on error type
    let statusCode = 500;
    if (error.message.includes('GROQ_API_KEY is not configured')) {
      statusCode = 500;
    } else if (error.message.includes('Groq API error (40') || error.message.includes('Groq API error (42')) {
      statusCode = 502;
    } else if (error.message.includes('timeout') || error.message.includes('connect')) {
      statusCode = 503;
    }

    return res.status(statusCode).json({
      success: false,
      error: error.message || 'An unexpected error occurred while generating the roadmap.'
    });
  }
}

module.exports = { generateRoadmapHandler };
