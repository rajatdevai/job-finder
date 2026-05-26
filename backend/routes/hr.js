import express from 'express';
import { hrEmailFinder } from '../services/hrEmailFinder.js';

const router = express.Router();

// Find HR emails
router.get('/find', async (req, res, next) => {
  const { company } = req.query;
  const apiKey = req.headers['x-openai-key'];

  if (!company) {
    return res.status(400).json({ error: { message: 'Query parameter "company" is required.' } });
  }

  if (!apiKey) {
    return res.status(400).json({ error: { message: 'Missing x-openai-key header. Please check Settings.' } });
  }

  try {
    const contacts = await hrEmailFinder.findHrEmails(company, apiKey);
    res.json({
      success: true,
      contacts
    });
  } catch (error) {
    console.error('[HR Find route error]:', error);
    next(error);
  }
});

export default router;
