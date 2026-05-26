import pdf from 'pdf-parse';
import mammoth from 'mammoth';
import { OpenAiService } from './openaiService.js';

/**
 * ResumeExtractor handles text extraction from files and calls OpenAI to structure it.
 */
export class ResumeExtractor {
  /**
   * Extracts raw text from file buffer based on MIME type
   * @param {Buffer} buffer 
   * @param {string} mimeType 
   * @returns {Promise<string>} Raw text of the resume
   */
  static async extractRawText(buffer, mimeType) {
    if (mimeType === 'application/pdf' || mimeType.includes('pdf')) {
      // pdf-parse can occasionally fail on certain PDFs, handle safely
      try {
        const data = await pdf(buffer);
        return data.text;
      } catch (err) {
        console.error('[pdf-parse error]:', err);
        throw new Error('Could not parse PDF file contents. Please verify file integrity.');
      }
    } else if (
      mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' || 
      mimeType.includes('docx') || 
      mimeType.includes('msword')
    ) {
      try {
        const result = await mammoth.extractRawText({ buffer });
        return result.value;
      } catch (err) {
        console.error('[mammoth error]:', err);
        throw new Error('Could not parse DOCX file contents.');
      }
    } else {
      throw new Error('Unsupported file format. Please upload PDF or DOCX only.');
    }
  }

  /**
   * Parses raw text into structured JSON using GPT-4o-mini
   * @param {string} rawText 
   * @param {string} apiKey 
   * @returns {Promise<object>} Parsed JSON schema
   */
  static async parseStructuredResume(rawText, apiKey) {
    const openai = OpenAiService.getClient(apiKey);

    const prompt = `Extract the following from this resume text and return ONLY valid JSON.
No explanation, no markdown, just raw JSON.

{
  "name": "string",
  "email": "string",
  "phone": "string",
  "location": "string",
  "current_title": "string",
  "total_experience_years": number,
  "skills": ["skill1", "skill2", ...],
  "tech_stack": ["React", "Node.js", ...],
  "soft_skills": ["Leadership", ...],
  "education": [{ "degree": "", "institution": "", "year": "" }],
  "experience": [{ "company": "", "title": "", "duration": "", "highlights": [""] }],
  "certifications": [""],
  "languages": [""],
  "summary": "2-3 sentence professional summary",
  "job_search_keywords": ["top 5 search terms to find relevant jobs for this person"]
}

Resume text:
${rawText}`;

    try {
      const response = await openai.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [{ role: 'user', content: prompt }],
        response_format: { type: 'json_object' },
        temperature: 0.1
      });

      const content = response.choices[0].message.content;
      return JSON.parse(content);
    } catch (error) {
      console.error('[OpenAI Resume Parsing Error]:', error);
      throw new Error(`Failed to extract structured data with OpenAI: ${error.message}`);
    }
  }
}
