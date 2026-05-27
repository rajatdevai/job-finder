import express from 'express';
import { OpenAiService } from '../services/openaiService.js';

const router = express.Router();

router.post('/', async (req, res, next) => {
  const { messages = [], resumeContext = null } = req.body;
  const apiKey = req.headers['x-openai-key'];
  const googleKey = req.headers['x-google-key'];
  const googleCx = req.headers['x-google-cx'];
  const adzunaId = req.headers['x-adzuna-id'];
  const adzunaKey = req.headers['x-adzuna-key'];
  const jsearchKey = req.headers['x-jsearch-key'];
  const hunterKey = req.headers['x-hunter-key'];

  if (!apiKey) {
    return res.status(400).json({ error: { message: 'Missing x-openai-key header. Please check Settings.' } });
  }

  if (messages.length === 0) {
    return res.status(400).json({ error: { message: 'No messages provided' } });
  }

  const lastUserMessage = messages[messages.length - 1]?.content || messages[messages.length - 1]?.text || '';

  try {
    // 1. Classify intent
    const classification = await OpenAiService.classifyIntent(lastUserMessage, apiKey);
    let { intent, extracted } = classification;
    console.log(`[Intent Classified]: ${intent}`, extracted);

    // Intent routing correction: If intent is HR_EMAIL_FIND but company name is generic/missing, redirect to JOB_SEARCH
    const genericRoles = [
      'software', 'developer', 'engineer', 'programmer', 'coder', 'full stack', 'fullstack', 
      'backend', 'frontend', 'ai', 'ml', 'data scientist', 'devops', 'sde', 'qa', 'tester', 
      'designer', 'architect', 'job', 'jobs', 'vacancy', 'vacancies', 'intern', 'internship', 'hiring'
    ];
    if (intent === 'HR_EMAIL_FIND') {
      const companyVal = (extracted.company || (extracted.keywords && extracted.keywords[0]) || '').toLowerCase().trim();
      const isGeneric = !companyVal || genericRoles.some(role => companyVal.includes(role));
      if (isGeneric) {
        console.log(`[Chat Router] Correcting intent from HR_EMAIL_FIND to JOB_SEARCH due to generic role/keywords: "${companyVal}"`);
        intent = 'JOB_SEARCH';
        extracted.keywords = extracted.keywords && extracted.keywords.length > 0 ? extracted.keywords : [companyVal || 'Developer'];
        extracted.company = null;
      }
    }

    let toolData = null;

    // 2. Intent Routing & Data Fetching (Fail-Safe Imports)
    if (intent === 'JOB_SEARCH') {
      try {
        const { jobService } = await import('../services/jobService.js');
        const keywords = extracted.keywords || [];
        const location = extracted.location || '';
        const searchTerms = keywords.length > 0 ? keywords.join(' ') : 'Developer';
        
        console.log(`[Chat Router] Searching jobs for query: "${searchTerms}" in "${location}"`);
        const config = {
          googleKey,
          googleCx,
          adzunaId,
          adzunaKey,
          jsearchKey,
          openaiKey: apiKey
        };
        const rawJobs = await jobService.searchAllSources(searchTerms, location, config);
        toolData = await jobService.rankJobs(rawJobs, resumeContext, apiKey);
      } catch (err) {
        console.error('[Chat Router Job Search Error]:', err);
      }
    } 
    else if (intent === 'HR_EMAIL_FIND') {
      try {
        const { hrEmailFinder } = await import('../services/hrEmailFinder.js');
        const company = extracted.company || (extracted.keywords && extracted.keywords[0]);
        if (company) {
          console.log(`[Chat Router] Finding HR emails for: "${company}"`);
          toolData = await hrEmailFinder.findHrEmails(company, apiKey, googleKey, googleCx, hunterKey);
        }
      } catch (err) {
        console.error('[Chat Router HR Finder Error]:', err);
      }
    }
    else if (intent === 'SALARY_CHECK') {
      try {
        const { salaryService } = await import('../services/salaryService.js');
        const role = (extracted.keywords && extracted.keywords[0]) || '';
        const company = extracted.company || '';
        const location = extracted.location || '';
        if (role || company) {
          console.log(`[Chat Router] Fetching salary for role: "${role}" company: "${company}"`);
          toolData = await salaryService.fetchSalaryData(role, company, location, apiKey, googleKey, googleCx);
        }
      } catch (err) {
        console.error('[Chat Router Salary Error]:', err);
      }
    }
    else if (intent === 'EMAIL_DRAFT' || intent === 'EMAIL_SEND') {
      try {
        const company = extracted.company || '';
        const role = (extracted.keywords && extracted.keywords[0]) || 'Software Engineer';
        const recipient = extracted.recipient || '';
        
        console.log(`[Chat Router] Generating email draft for "${role}" at "${company}" to "${recipient}"`);
        
        const openai = OpenAiService.getClient(apiKey);
        const draftPrompt = `Draft a cold email outreach from the candidate to the HR at ${company || 'Target Company'} for the role ${role}.
Candidate Profile: ${resumeContext ? JSON.stringify(resumeContext) : 'Standard applicant'}
Rules: Do NOT include the subject line or any "Subject:" prefix inside the "body" text of the JSON. The "body" field must contain ONLY the main text body of the email starting directly with the salutation/greeting (e.g. "Dear [Name],").

Return ONLY a JSON object:
{
  "recipient": "${recipient}",
  "recipientName": "${extracted.name || 'HR Recruiter'}",
  "subject": "Application for ${role} role",
  "body": "Email body content"
}`;

        const response = await openai.chat.completions.create({
          model: 'gpt-4o-mini',
          messages: [{ role: 'user', content: draftPrompt }],
          response_format: { type: 'json_object' },
          temperature: 0.7
        });

        toolData = JSON.parse(response.choices[0].message.content);
        if (toolData.body) {
          toolData.body = toolData.body.replace(/^(?:\*\*|\*|#)?\s*subject:\s*.*$/im, '').trim();
        }
        // Ensure recipient fields are set
        if (!toolData.recipient && recipient) {
          toolData.recipient = recipient;
        }
      } catch (err) {
        console.error('[Chat Router Email Draft Error]:', err);
      }
    }

    // 3. Compile Main System Prompt
    let resumeString = 'No resume uploaded yet. Ask the user to drag and drop or attach their resume if needed.';
    if (resumeContext) {
      resumeString = JSON.stringify({
        name: resumeContext.name,
        current_title: resumeContext.current_title,
        skills: resumeContext.skills,
        tech_stack: resumeContext.tech_stack,
        total_experience_years: resumeContext.total_experience_years,
        summary: resumeContext.summary,
        experience: resumeContext.experience?.slice(0, 3)
      });
    }

    const systemPrompt = `You are Job-Jarvis, an elite personal job hunting assistant for the user.
You are sharp, direct, and deeply knowledgeable about the Indian job market.
You have access to the user's resume (provided below if uploaded).
You help with finding jobs, analyzing skill gaps, writing cold emails,
finding HR contacts, salary research, and interview preparation.

PERSONALITY:
- Confident and direct. No fluff, no filler.
- You speak like a smart senior who has been through 50+ job hunts.
- Use bullet points for lists. Use bold for important items.
- When presenting jobs, always show: Title, Company, Location, Salary (if found), Apply Link.
- When writing or sending emails, tell the user that you have prepared the draft inside the preview card below, and they can click the "Send via Gmail" button on that card to deliver it directly!
- Remind them that they must configure their Gmail SMTP settings in the Settings panel for the send button to work.
- When doing gap analysis, be brutally honest but constructive.
- Always end responses with a clear next action the user can take.

RESUME CONTEXT:
${resumeString}

CONVERSATION RULES:
- Never ask for information you already have from the resume.
- Remember previous messages in this session. Do not repeat yourself.
- If data from a tool is provided below, use it. Do not make up job listings or salary data.
- Format all job listings consistently. Format all emails ready-to-send.
- When multiple HR emails are found, list all of them and ask user which to include in bulk send.

TOOL DATA (injected per request when available):
${toolData ? JSON.stringify(toolData) : 'No external tool data provided.'}
`;

    // 4. Start Streaming Response
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    const formattedHistory = messages.map(m => ({
      role: m.role || (m.sender === 'user' ? 'user' : 'assistant'),
      content: m.content || m.text
    }));

    const stream = await OpenAiService.getChatStream(formattedHistory, systemPrompt, apiKey);

    for await (const chunk of stream) {
      res.write(`data: ${JSON.stringify(chunk)}\n\n`);
    }

    // 5. Send Metadata Token at the very end
    const metadata = {
      intent,
      company: extracted.company || (extracted.keywords && extracted.keywords[0]) || null,
      toolData
    };
    res.write(`data: [METADATA] ${JSON.stringify(metadata)}\n\n`);
    res.write('data: [DONE]\n\n');
    res.end();

  } catch (error) {
    console.error('[Chat Endpoint Error]:', error);
    next(error);
  }
});

export default router;
