import nodemailer from 'nodemailer';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { OpenAiService } from './openaiService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Service to execute SMTP email transmissions and AI personalizations.
 */
export class GmailService {
  /**
   * Personalizes an email template using GPT-4o-mini.
   * @param {string} templateText 
   * @param {string} hrName 
   * @param {string} company 
   * @param {string} apiKey 
   * @returns {Promise<string>} Personalized text
   */
  static async personalizeEmail(templateText, hrName, company, apiKey) {
    if (!apiKey) return templateText;
    const openai = OpenAiService.getClient(apiKey);

    const prompt = `Personalize this email template for ${hrName || 'HR/Recruiter'} at ${company || 'the company'}.
Change only the opening line and company-specific reference.
Keep everything else identical.
Do NOT prepend "Subject:" or include any subject line inside your output. Start directly with the greeting.
Template:
${templateText}`;

    try {
      const response = await openai.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.3
      });
      let resultText = response.choices[0].message.content || templateText;
      resultText = resultText.replace(/^(?:\*\*|\*|#)?\s*subject:\s*.*$/im, '').trim();
      return resultText;
    } catch (err) {
      console.warn('Personalization failed, falling back to base template:', err.message);
      return templateText;
    }
  }

  /**
   * Sends a single email via Gmail SMTP.
   */
  static async sendGmail({ to, subject, body, attachResume, attachments = [], senderName, gmailUser, gmailAppPassword }) {
    const user = gmailUser || process.env.GMAIL_USER;
    const pass = gmailAppPassword || process.env.GMAIL_APP_PASSWORD;

    if (!user || !pass || user === 'your_gmail@gmail.com' || pass === 'your_gmail_app_password') {
      throw new Error('Gmail SMTP credentials are missing. Please update them in Settings.');
    }

    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: { user, pass },
      tls: {
        rejectUnauthorized: false
      }
    });

    const mailOptions = {
      from: `"${senderName || 'Job Hunter'}" <${user}>`,
      to,
      subject,
      text: body,
      attachments: [...attachments]
    };

    // Auto-attach active resume if it exists in uploads folder
    if (attachResume) {
      const uploadsDir = path.join(__dirname, '../uploads');
      let resumeFile = null;

      if (fs.existsSync(path.join(uploadsDir, 'active_resume.pdf'))) {
        resumeFile = {
          filename: 'Resume.pdf',
          path: path.join(uploadsDir, 'active_resume.pdf'),
          contentType: 'application/pdf'
        };
      } else if (fs.existsSync(path.join(uploadsDir, 'active_resume.docx'))) {
        resumeFile = {
          filename: 'Resume.docx',
          path: path.join(uploadsDir, 'active_resume.docx'),
          contentType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
        };
      }

      if (resumeFile) {
        mailOptions.attachments.push(resumeFile);
        console.log(`[GmailService] Attaching resume file: ${resumeFile.filename}`);
      } else {
        console.warn('[GmailService] Resume attachment requested, but no active_resume file exists in uploads.');
      }
    }

    return transporter.sendMail(mailOptions);
  }
}

export const gmailService = GmailService;
