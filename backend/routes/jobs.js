import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { jobService } from '../services/jobService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = express.Router();

// Search Jobs
router.get('/search', async (req, res, next) => {
  const { keywords, location = '' } = req.query;
  const apiKey = req.headers['x-openai-key'];
  const googleKey = req.headers['x-google-key'];
  const googleCx = req.headers['x-google-cx'];
  const adzunaId = req.headers['x-adzuna-id'];
  const adzunaKey = req.headers['x-adzuna-key'];
  const jsearchKey = req.headers['x-jsearch-key'];

  if (!keywords) {
    return res.status(400).json({ error: { message: 'Query parameter "keywords" is required.' } });
  }

  try {
    // 1. Read parsed resume from persistence if available
    let resumeContext = null;
    try {
      const resumePath = path.join(__dirname, '../uploads/parsed_resume.json');
      if (fs.existsSync(resumePath)) {
        resumeContext = JSON.parse(fs.readFileSync(resumePath, 'utf8'));
      }
    } catch (e) {
      console.warn('[Jobs Search] Could not load persistent resume for ranking:', e.message);
    }

    const config = {
      googleKey,
      googleCx,
      adzunaId,
      adzunaKey,
      jsearchKey,
      openaiKey: apiKey
    };

    // 2. Fetch jobs from platforms
    const rawJobs = await jobService.searchAllSources(keywords, location, config);

    // 3. Rank jobs via GPT if key and resume context exist
    const rankedJobs = await jobService.rankJobs(rawJobs, resumeContext, apiKey);

    res.json({
      success: true,
      jobs: rankedJobs
    });
  } catch (error) {
    console.error('[Jobs search route error]:', error);
    next(error);
  }
});

// Get job details stub
router.get('/details/:id', (req, res) => {
  res.json({
    success: true,
    job: {
      id: req.params.id,
      title: 'Full Job Details',
      company: 'Careers Portal',
      description: 'Job details loaded successfully.'
    }
  });
});

export default router;
