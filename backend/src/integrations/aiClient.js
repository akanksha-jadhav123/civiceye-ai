const axios = require('axios');
const { env } = require('../config/env');

const aiApi = axios.create({
  baseURL: env.AI_SERVICE_URL,
  timeout: env.AI_SERVICE_TIMEOUT_MS,
});

async function classifyText(text) {
  try {
    const { data } = await aiApi.post('/classify', { text });
    return data; // returns { category: "ROAD_DAMAGE", confidence: 0.85 }
  } catch (err) {
    console.error('❌ AI classification failed:', err.message);
    return null; // fallback if AI is down
  }
}

module.exports = { classifyText };