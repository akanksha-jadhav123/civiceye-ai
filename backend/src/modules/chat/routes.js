const express = require('express');
const axios = require('axios');
const { requireAuth } = require('../../middleware/auth');
const { env } = require('../../config/env');
const asyncHandler = require('../../utils/asyncHandler');

const router = express.Router();

router.post('/', requireAuth, asyncHandler(async (req, res) => {
  const { message } = req.body;

  try {
    // Send the message to Python (which calls Gemini)
    const aiRes = await axios.post(`${env.AI_SERVICE_URL}/chat`, { message });
    
    // Return the reply directly to the frontend
    res.json({ success: true, data: { reply: aiRes.data.reply } });

  } catch (error) {
    console.error('AI Service Error:', error.message);
    res.json({ 
      success: true, 
      data: { reply: "I am having trouble connecting to my AI brain right now. Please check your internet connection and try again." } 
    });
  }
}));

module.exports = router;