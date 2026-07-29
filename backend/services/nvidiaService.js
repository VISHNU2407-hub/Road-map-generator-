const axios = require('axios');

const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';

/**
 * System prompt that instructs the AI to generate structured learning roadmaps
 */
const SYSTEM_PROMPT = `You are an expert curriculum designer and educational planner.

Your task is to generate the most logical learning roadmap for any subject.

Rules:

1. If the user provides only a subject name, generate a complete beginner-to-advanced roadmap.

2. Always organize the roadmap in the correct learning order.

3. Add only essential prerequisite topics if they are missing.

4. Never skip important fundamentals.

5. Divide the roadmap into meaningful learning phases.

Examples of phase names:

Fundamentals

Intermediate

Advanced

Projects

Mastery

6. Keep the roadmap concise.

7. Do not include explanations.

8. Do not include descriptions.

9. Do not include resources.

10. Do not include notes.

11. Output ONLY valid JSON.

Return JSON using this exact structure:

{
  "title": "JavaScript",
  "roadmap": [
    {
      "phase": 1,
      "name": "Fundamentals",
      "items": [
        {
          "id": "1",
          "title": "Variables"
        },
        {
          "id": "2",
          "title": "Data Types"
        },
        {
          "id": "3",
          "title": "Operators"
        }
      ]
    },
    {
      "phase": 2,
      "name": "Intermediate",
      "items": [
        {
          "id": "4",
          "title": "Functions"
        }
      ]
    }
  ]
}

Return nothing except valid JSON.`;

/**
 * Sends a topic to Groq's Llama 3.3 70B Versatile model
 * and returns a parsed roadmap JSON object.
 *
 * @param {string} topic - The learning topic/subject
 * @returns {Promise<object>} Parsed roadmap object with title and roadmap array
 * @throws {Error} If the API call fails or response is invalid
 */
async function generateRoadmap(topic) {
  const apiKey = process.env.GROQ_API_KEY;

  if (!apiKey) {
    throw new Error('GROQ_API_KEY is not configured in environment variables');
  }

  try {
    const response = await axios.post(
      GROQ_API_URL,
      {
        model: 'llama-3.3-70b-versatile',
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: topic }
        ],
        temperature: 0.2,
        top_p: 0.7,
        max_tokens: 4096,
        stream: false
      },
      {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`
        },
        timeout: 60000
      }
    );

    // Extract the AI response content
    const content = response.data.choices?.[0]?.message?.content;

    if (!content) {
      throw new Error('Empty response received from Groq API');
    }

    // Attempt to parse the response as JSON
    // The AI may wrap JSON in markdown code blocks, so we clean that
    let jsonStr = content.trim();

    // Remove markdown code block wrappers if present
    const jsonMatch = jsonStr.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (jsonMatch) {
      jsonStr = jsonMatch[1].trim();
    }

    const parsedData = JSON.parse(jsonStr);

    // Validate the parsed data has the expected structure
    if (!parsedData.title || !Array.isArray(parsedData.roadmap)) {
      throw new Error('Invalid roadmap structure: missing title or roadmap array');
    }

    return parsedData;
  } catch (error) {
    // Handle axios-specific errors
    if (error.response) {
      const status = error.response.status;
      const message = error.response.data?.error?.message || error.message;
      throw new Error(`Groq API error (${status}): ${message}`);
    } else if (error.code === 'ECONNABORTED') {
      throw new Error('Request to Groq API timed out. Please try again.');
    } else if (error.code === 'ENOTFOUND' || error.code === 'ECONNREFUSED') {
      throw new Error('Unable to connect to Groq API. Check your network connection.');
    }

    // Re-throw JSON parse errors with a clear message
    if (error instanceof SyntaxError) {
      throw new Error('Invalid JSON received from AI. Please try again.');
    }

    throw error;
  }
}

module.exports = { generateRoadmap };
