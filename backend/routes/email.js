import express from 'express';
import multer from 'multer';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { gmailService } from '../services/gmailService.js';
import { OpenAiService } from '../services/openaiService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = express.Router();
const upload = multer({ dest: path.join(__dirname, '../uploads/') });

// Draft Cold Email
router.post('/draft', async (req, res, next) => {
  const { candidateProfile, company, role, hrName } = req.body;
  const apiKey = req.headers['x-openai-key'];

  if (!apiKey) {
    return res.status(400).json({ error: { message: 'Missing x-openai-key header.' } });
  }

  try {
    const openai = OpenAiService.getClient(apiKey);

    const prompt = `Write a cold email from this candidate to the HR/recruiter at ${company || 'Target Company'} for the ${role || 'Target Role'} position.

CANDIDATE PROFILE: ${candidateProfile ? JSON.stringify(candidateProfile) : 'Standard applicant'}
TARGET COMPANY: ${company || 'Target Company'}
TARGET ROLE: ${role || 'Target Role'}
HR NAME (if known): ${hrName || 'HR/Recruiter'}
TONE: Professional but human. Not robotic. Not sycophantic.

EMAIL RULES:
- Do NOT include the subject line or any "Subject:" prefix inside the "body" text of the JSON. The "body" field must contain ONLY the main text body of the email starting directly with the salutation/greeting (e.g. "Dear [HR Name],").
- Subject line: specific, not generic ("Application for React Developer role" is bad. "React Dev with 4yr fintech experience — {name}" is good.)
- Opening: one specific line about why THIS company (not copy-paste opener)
- Body: 2-3 lines max on most relevant experience. Use numbers if possible.
- CTA: clear single ask (15-min call, or review attached resume)
- Sign off: name, phone, LinkedIn, GitHub (if relevant)
- Length: under 150 words. Recruiters don't read essays.

Return the email in this exact JSON structure:
{
  "subject": "Email Subject Line",
  "body": "Email Body Text"
}`;

    const response = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [{ role: 'user', content: prompt }],
      response_format: { type: 'json_object' },
      temperature: 0.7
    });

    const result = JSON.parse(response.choices[0].message.content);
    let cleanedBody = result.body || '';
    cleanedBody = cleanedBody.replace(/^(?:\*\*|\*|#)?\s*subject:\s*.*$/im, '').trim();

    res.json({
      success: true,
      subject: result.subject,
      body: cleanedBody
    });
  } catch (error) {
    console.error('[Email Draft Router Error]:', error);
    next(error);
  }
});

// Bulk Send Outreach Emails with file attachments
router.post('/bulk-send', upload.array('attachments'), async (req, res, next) => {
  const apiKey = req.headers['x-openai-key'];

  // Parse fields (since frontend uses FormData, values will be sent as strings)
  let recipients = [];
  try {
    recipients = typeof req.body.recipients === 'string' ? JSON.parse(req.body.recipients) : (req.body.recipients || []);
  } catch (e) {
    console.warn('[Bulk Send] Failed to parse recipients:', e.message);
  }

  let template = {};
  try {
    template = typeof req.body.template === 'string' ? JSON.parse(req.body.template) : (req.body.template || {});
  } catch (e) {
    console.warn('[Bulk Send] Failed to parse template:', e.message);
  }

  const attachResume = req.body.attachResume === 'true' || req.body.attachResume === true;
  const senderName = req.body.senderName || 'Applicant';
  const gmailUser = req.body.gmailUser;
  const gmailAppPassword = req.body.gmailAppPassword;
  const company = req.body.company || '';

  if (recipients.length === 0) {
    // Clean up uploaded files before returning
    if (req.files) {
      req.files.forEach(file => {
        if (fs.existsSync(file.path)) fs.unlinkSync(file.path);
      });
    }
    return res.status(400).json({ error: { message: 'Recipients list is empty.' } });
  }

  const extraAttachments = (req.files || []).map(file => ({
    filename: file.originalname,
    path: file.path
  }));

  try {
    const results = [];

    // Personalize and send to each recipient in sequence
    for (const recipient of recipients) {
      try {
        console.log(`[Email Route] Personalizing and sending email to: "${recipient.email}"`);
        
        // 1. Personalize using GPT-4o-mini
        const personalizedBody = await gmailService.personalizeEmail(
          template.body,
          recipient.name,
          recipient.company || company,
          apiKey
        );

        // 2. Send via SMTP with custom attachment array
        await gmailService.sendGmail({
          to: recipient.email,
          subject: template.subject,
          body: personalizedBody,
          attachResume,
          attachments: extraAttachments,
          senderName,
          gmailUser,
          gmailAppPassword
        });

        results.push({ email: recipient.email, success: true });
      } catch (err) {
        console.error(`[Bulk Send Failed for ${recipient.email}]:`, err);
        results.push({ email: recipient.email, success: false, error: err.message });
      }
    }

    // Cleanup extra attachments from server disk
    extraAttachments.forEach(file => {
      if (fs.existsSync(file.path)) fs.unlinkSync(file.path);
    });

    res.json({
      success: true,
      results
    });
  } catch (error) {
    // Safe cleanup in case of catastrophic router failure
    extraAttachments.forEach(file => {
      if (fs.existsSync(file.path)) fs.unlinkSync(file.path);
    });
    console.error('[Bulk Send Router Error]:', error);
    next(error);
  }
});

// Generate Personalized Email via AI (using candidate resume + unstructured input/JD)
router.post('/generate', async (req, res, next) => {
  const { resumeContext, inputText } = req.body;
  const apiKey = req.headers['x-openai-key'];

  if (!apiKey) {
    return res.status(400).json({ error: { message: 'Missing x-openai-key header. Please check Settings.' } });
  }

  if (!resumeContext) {
    return res.status(400).json({ error: { message: 'Supporting document (Resume Context) is required for this feature.' } });
  }

  if (!inputText || !inputText.trim()) {
    return res.status(400).json({ error: { message: 'Input JD, draft, or unstructured instructions are required.' } });
  }

  try {
    const openai = OpenAiService.getClient(apiKey);

    const prompt = `You are an expert copywriter with 15 years of experience crafting high-conversion cold outreach and job application emails.
Using the candidate's resume context and the raw inputs provided (which could be a Job Description (JD), a rough email draft, or unstructured ideas), write a polished, high-converting email.

CANDIDATE RESUME PROFILE:
${JSON.stringify(resumeContext)}

RAW INPUT DATA (Job Description, Draft, or Notes):
${inputText}

EMAIL COPYWRITING RULES:
- Do NOT include the subject line or any "Subject:" prefix inside the "body" text of the JSON. The "body" field must contain ONLY the main text body of the email starting directly with the salutation/greeting (e.g. "Dear [Recipient Name],").
- Subject Line: Specific, personalized, and attention-grabbing. Avoid templates like "Application for React Developer". Instead, align with the candidate highlights (e.g. "React Dev with 4yr Fintech Exp — interested in [Company]'s scaling plans").
- Opening: One unique, compelling sentence referencing the input data or company context (not copy-pasted).
- Body: 2-3 short sentences connecting candidate achievements directly with the requirements in the input text. Quantify achievements (%, values) where possible.
- Call to Action (CTA): Clear, low-friction, single ask (e.g. 10-minute coffee chat or review of attachment).
- Tone: Highly professional, direct, and human—not robotic.
- Length: Under 150 words.

Return ONLY a JSON object in this exact format:
{
  "subject": "Compelling Subject Line",
  "body": "Hi [Recipient Name],\\n\\n[Email Body Text]\\n\\nBest regards,\\n[Candidate Name]"
}`;

    const response = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [{ role: 'user', content: prompt }],
      response_format: { type: 'json_object' },
      temperature: 0.7
    });

    const result = JSON.parse(response.choices[0].message.content);
    let cleanedBody = result.body || '';
    cleanedBody = cleanedBody.replace(/^(?:\*\*|\*|#)?\s*subject:\s*.*$/im, '').trim();

    res.json({
      success: true,
      subject: result.subject,
      body: cleanedBody
    });
  } catch (error) {
    console.error('[Email AI Generator Error]:', error);
    next(error);
  }
});

export default router;
