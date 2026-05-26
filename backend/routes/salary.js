import express from 'express';
import { salaryService } from '../services/salaryService.js';

const router = express.Router();

// Get synthesized salary pay bands
router.get('/check', async (req, res, next) => {
  const { role, company, location = '' } = req.query;
  const apiKey = req.headers['x-openai-key'];

  if (!role && !company) {
    return res.status(400).json({ error: { message: 'Query parameters "role" or "company" are required.' } });
  }

  if (!apiKey) {
    return res.status(400).json({ error: { message: 'Missing x-openai-key header. Please check Settings.' } });
  }

  try {
    const data = await salaryService.fetchSalaryData(
      role || 'Software Engineer',
      company || 'Tech Company',
      location,
      apiKey
    );

    res.json({
      success: true,
      salaryData: data
    });
  } catch (error) {
    console.error('[Salary check route error]:', error);
    next(error);
  }
});

export default router;
