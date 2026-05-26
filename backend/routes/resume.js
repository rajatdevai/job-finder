import express from 'express';
import multer from 'multer';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { ResumeExtractor } from '../services/resumeExtractor.js';
import { OpenAiService } from '../services/openaiService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = express.Router();

// Multer storage and upload configs
const upload = multer({
  dest: path.join(__dirname, '../uploads/'),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (ext !== '.pdf' && ext !== '.docx') {
      return cb(new Error('Only PDF and DOCX files are allowed!'), false);
    }
    cb(null, true);
  }
});

// Upload and Parse Resume
router.post('/upload', upload.single('resume'), async (req, res, next) => {
  const file = req.file;
  const apiKey = req.headers['x-openai-key'];

  if (!file) {
    return res.status(400).json({ error: { message: 'No file uploaded' } });
  }

  if (!apiKey) {
    if (fs.existsSync(file.path)) fs.unlinkSync(file.path);
    return res.status(400).json({ error: { message: 'Missing x-openai-key header' } });
  }

  try {
    const fileBuffer = fs.readFileSync(file.path);
    const rawText = await ResumeExtractor.extractRawText(fileBuffer, file.mimetype);
    const parsed = await ResumeExtractor.parseStructuredResume(rawText, apiKey);

    // Copy to persistent active_resume path, overriding any old active resumes
    const ext = path.extname(file.originalname).toLowerCase();
    const activePath = path.join(__dirname, '../uploads/active_resume' + ext);

    if (fs.existsSync(path.join(__dirname, '../uploads/active_resume.pdf'))) {
      fs.unlinkSync(path.join(__dirname, '../uploads/active_resume.pdf'));
    }
    if (fs.existsSync(path.join(__dirname, '../uploads/active_resume.docx'))) {
      fs.unlinkSync(path.join(__dirname, '../uploads/active_resume.docx'));
    }

    fs.copyFileSync(file.path, activePath);

    // Write structured resume JSON persistently for other services to access
    fs.writeFileSync(
      path.join(__dirname, '../uploads/parsed_resume.json'),
      JSON.stringify(parsed)
    );

    // Remove temp file
    if (fs.existsSync(file.path)) fs.unlinkSync(file.path);

    res.json({
      success: true,
      parsed,
      rawText
    });
  } catch (error) {
    if (file && fs.existsSync(file.path)) {
      fs.unlinkSync(file.path);
    }
    console.error('[Resume upload route error]:', error);
    next(error);
  }
});

// Compare Resume vs Job Description
router.post('/gap-analysis', async (req, res, next) => {
  const { resumeContext, jdText } = req.body;
  const apiKey = req.headers['x-openai-key'];

  if (!apiKey) {
    return res.status(400).json({ error: { message: 'Missing x-openai-key header' } });
  }

  if (!resumeContext || !jdText) {
    return res.status(400).json({ error: { message: 'Resume context and Job Description text are required.' } });
  }

  try {
    const openai = OpenAiService.getClient(apiKey);

    const prompt = `You are a technical recruiter with 15 years of experience.
Compare the candidate's resume against this job description.
Be specific, be honest, be actionable.

Return your analysis in this exact structure:

## ✅ Strong Matches (highlight these in your application)
- [skill/experience] — why it's relevant

## ⚠️ Partial Matches (position these carefully)
- [skill/experience] — what you have vs what they want

## ❌ Gaps (missing from resume)
- [requirement] — how critical it is (must-have / nice-to-have)

## 🎯 ATS Optimization
List 8-10 exact keywords from the JD you should add to your resume
(only if you genuinely have that experience):
- keyword: where to add it in your resume

## 📝 Resume Bullets to Rewrite
Pick 3 existing bullets from their resume and rewrite them to better match this JD:
Original: ...
Rewrite: ...

## 🚦 Overall Match Score
X / 10 — one sentence verdict

CANDIDATE RESUME:
${JSON.stringify(resumeContext)}

JOB DESCRIPTION:
${jdText}`;

    const response = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.5
    });

    const analysisText = response.choices[0].message.content;

    res.json({
      success: true,
      analysisText
    });
  } catch (error) {
    console.error('[Resume gap analysis route error]:', error);
    next(error);
  }
});

export default router;
