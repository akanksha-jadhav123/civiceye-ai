const axios = require('axios');
const { env } = require('../config/env');

const aiApi = axios.create({
  baseURL: env.AI_SERVICE_URL,
  timeout: env.AI_SERVICE_TIMEOUT_MS, // Increased timeout for LLM
});

async function classifyText(text) {
  try {
    const { data } = await aiApi.post('/classify', { text });
    return data;
    // Returns { category, confidence, priority, summary }
  } catch (err) {
    console.error('❌ AI classification failed:', err.message);
    return null;
  }
}

module.exports = { classifyText };
