import OpenAI from 'openai';

/**
 * OpenAI Service class handling Chat Completion streams and Intent Parsing.
 */
export class OpenAiService {
  /**
   * Initializes OpenAI client dynamically with user key.
   * @param {string} apiKey 
   */
  static getClient(apiKey) {
    if (!apiKey) {
      throw new Error('OpenAI API Key is missing. Please input your key in the app Settings.');
    }
    return new OpenAI({ apiKey });
  }

  /**
   * Classifies user message intent using gpt-4o-mini.
   * @param {string} userMessage 
   * @param {string} apiKey 
   * @returns {Promise<object>} Parsed JSON classifier output
   */
  static async classifyIntent(userMessage, apiKey) {
    const openai = this.getClient(apiKey);

    const prompt = `You are an intent classifier for a job hunting assistant.
Classify the user message into exactly ONE of these intents:

INTENTS:
- JOB_SEARCH: user wants to find jobs, vacancies, or get contact info for recent openings in general roles/locations (keywords: find jobs, search jobs, show me vacancies, get job emails, get HR mail IDs for recent jobs). If no specific company name is mentioned, this is a JOB_SEARCH.
- HR_EMAIL_FIND: user wants HR or recruiter contact email for a SPECIFIC named company (e.g. Swiggy, Razorpay, Google). Do NOT use this if they ask for emails of general roles, vacancies, or if no specific company name is mentioned.
- RESUME_ANALYZE: user wants their resume analyzed or improved
- GAP_ANALYSIS: user wants to compare resume against a job description
- EMAIL_DRAFT: user wants to write a cold email or cover letter
- EMAIL_SEND: user wants to actually send email(s) to HR(s)
- SALARY_CHECK: user wants salary data for a role or company
- JOB_TRACKER: user wants to update or view their application tracker
- INTERVIEW_PREP: user wants interview questions or prep for a role
- FOLLOW_UP: user wants a follow-up email drafted
- GENERAL_CHAT: anything else, general conversation or advice

Return ONLY a JSON object like:
{
  "intent": "JOB_SEARCH",
  "confidence": 0.95,
  "extracted": {
    "keywords": ["React Developer"],
    "location": "Bangalore",
    "salary_max": "15 LPA",
    "company": null,
    "jd_text": null
  }
}

User Message:
"${userMessage}"`;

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
      console.error('[OpenAI Intent Classification Error]:', error);
      return {
        intent: 'GENERAL_CHAT',
        confidence: 1.0,
        extracted: { keywords: [], location: null, company: null }
      };
    }
  }

  /**
   * Fetches OpenAI Chat Completions stream.
   * @param {Array} messages 
   * @param {string} systemPrompt 
   * @param {string} apiKey 
   */
  static async getChatStream(messages, systemPrompt, apiKey) {
    const openai = this.getClient(apiKey);

    const apiMessages = [
      { role: 'system', content: systemPrompt },
      ...messages
    ];

    return openai.chat.completions.create({
      model: 'gpt-4o',
      messages: apiMessages,
      stream: true,
      temperature: 0.7
    });
  }
}
