const express = require('express');
const OpenAI = require('openai');

const router = express.Router();

// Groq is OpenAI-compatible — just change baseURL and use a free model
const groq = new OpenAI({
  apiKey: process.env.GROQ_API_KEY,
  baseURL: 'https://api.groq.com/openai/v1'
});

const MODEL = 'llama-3.1-8b-instant';

async function complete(messages, max_tokens = 300) {
  const res = await groq.chat.completions.create({ model: MODEL, messages, max_tokens });
  return res.choices[0].message.content.trim();
}

/**
 * @swagger
 * /ai/description:
 *   post:
 *     summary: Generate an AI product description
 *     tags: [AI]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [productName, category]
 *             properties:
 *               productName:
 *                 type: string
 *               category:
 *                 type: string
 *               keywords:
 *                 type: string
 *     responses:
 *       200:
 *         description: Generated product description
 */
router.post('/description', async (req, res) => {
  try {
    const { productName, category, keywords } = req.body;
    if (!productName || !category) {
      return res.status(400).json({ success: false, message: 'productName and category are required' });
    }
    const prompt = `Write a compelling, SEO-friendly e-commerce product description.
Product: ${productName}
Category: ${category}
${keywords ? `Key features: ${keywords}` : ''}
Keep it under 80 words, professional and engaging. Return only the description text.`;

    const description = await complete([{ role: 'user', content: prompt }], 200);
    res.json({ success: true, description });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * @swagger
 * /ai/recommendations:
 *   post:
 *     summary: Get AI product recommendations based on purchase history
 *     tags: [AI]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [purchaseHistory]
 *             properties:
 *               purchaseHistory:
 *                 type: array
 *                 items:
 *                   type: string
 *     responses:
 *       200:
 *         description: List of recommended product types
 */
router.post('/recommendations', async (req, res) => {
  try {
    const { purchaseHistory, availableCategories } = req.body;
    if (!purchaseHistory || purchaseHistory.length === 0) {
      return res.status(400).json({ success: false, message: 'purchaseHistory is required' });
    }
    const prompt = `Based on these recent purchases: ${purchaseHistory.join(', ')}.
${availableCategories ? `Available categories: ${availableCategories.join(', ')}.` : ''}
Suggest 5 product types the customer would likely buy next.
Return ONLY a JSON array like: [{"name":"product","reason":"why"}]. No markdown, no explanation.`;

    const text = await complete([{ role: 'user', content: prompt }], 400);
    let recommendations;
    try { recommendations = JSON.parse(text); }
    catch { recommendations = text; }
    res.json({ success: true, recommendations });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * @swagger
 * /ai/chat:
 *   post:
 *     summary: AI customer support chatbot
 *     tags: [AI]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [message]
 *             properties:
 *               message:
 *                 type: string
 *               history:
 *                 type: array
 *                 items:
 *                   type: object
 *     responses:
 *       200:
 *         description: AI response
 */
router.post('/chat', async (req, res) => {
  try {
    const { message, history = [] } = req.body;
    if (!message) return res.status(400).json({ success: false, message: 'message is required' });

    const messages = [
      {
        role: 'system',
        content: `You are a helpful customer support agent for ShopCloud, an e-commerce platform.
Help customers with orders, returns, products, shipping, and payments.
Be concise, friendly, and professional. Answer in the same language as the customer.`
      },
      ...history.slice(-10),
      { role: 'user', content: message }
    ];

    const reply = await complete(messages, 350);
    res.json({ success: true, reply });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * @swagger
 * /ai/review-summary:
 *   post:
 *     summary: Generate a summary of product reviews
 *     tags: [AI]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [reviews]
 *             properties:
 *               reviews:
 *                 type: array
 *                 items:
 *                   type: string
 *     responses:
 *       200:
 *         description: Summary of reviews
 */
router.post('/review-summary', async (req, res) => {
  try {
    const { reviews } = req.body;
    if (!reviews || reviews.length === 0) {
      return res.status(400).json({ success: false, message: 'reviews array is required' });
    }
    const prompt = `Summarize these customer reviews in 2-3 sentences. Highlight the main positives and negatives:\n${reviews.map((r, i) => `${i + 1}. ${r}`).join('\n')}`;
    const summary = await complete([{ role: 'user', content: prompt }], 200);
    res.json({ success: true, summary });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
