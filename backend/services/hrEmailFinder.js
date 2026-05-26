import axios from 'axios';
import dns from 'dns';
import { OpenAiService } from './openaiService.js';

const dnsPromises = dns.promises;

/**
 * Service to hunt, guess, and verify human resources email addresses for companies.
 */
export class HrEmailFinder {
  /**
   * Finds HR emails for a given company.
   * @param {string} companyName 
   * @param {string} apiKey OpenAI API key for guessing & domain resolution
   */
  static async findHrEmails(companyName, apiKey, customGoogleKey = '', customGoogleCx = '', customHunterKey = '') {
    console.log(`[HrEmailFinder] Querying HR contacts for company: "${companyName}"`);
    
    // 1. Resolve company domain (e.g. Swiggy -> swiggy.in)
    const domain = await this.resolveCompanyDomain(companyName, apiKey);
    console.log(`[HrEmailFinder] Resolved domain: ${domain}`);

    // 2. Fetch parallel search results
    const hunterPromise = this.queryHunterIo(domain, customHunterKey);
    const googleSearchPromise = this.queryGoogleSearch(companyName, domain, customGoogleKey, customGoogleCx);
    const guesserPromise = this.guessPatterns(companyName, domain, apiKey);

    const [hunterEmails, googleEmails, guessedEmails] = await Promise.all([
      hunterPromise,
      googleSearchPromise,
      guesserPromise
    ]);

    // 3. Merge and Deduplicate
    const allEmails = [...hunterEmails, ...googleEmails, ...guessedEmails];
    const seenEmails = new Set();
    const uniqueEmails = [];

    for (const item of allEmails) {
      const emailLower = item.email?.toLowerCase().trim();
      if (!emailLower || seenEmails.has(emailLower)) continue;
      seenEmails.add(emailLower);
      uniqueEmails.push(item);
    }

    // 4. Validate MX Record & confidence rating
    const verifiedEmails = await Promise.all(
      uniqueEmails.map(async (item) => {
        const hasMx = await this.verifyMx(item.email);
        
        let confidence = 'Guessed';
        if (item.source === 'Hunter.io') {
          confidence = 'Verified';
        } else if (hasMx) {
          confidence = 'Likely';
        }

        return {
          name: item.name || 'HR Recruiter',
          title: item.title || 'Talent Acquisition',
          email: item.email,
          confidence,
          verification: confidence // backwards compatibility
        };
      })
    );

    return verifiedEmails;
  }

  /**
   * Guesses primary company domain name using OpenAI gpt-4o-mini.
   */
  static async resolveCompanyDomain(company, apiKey) {
    const openai = OpenAiService.getClient(apiKey);
    const prompt = `Find the primary internet domain name (e.g. swiggy.in, razorpay.com, google.com, phonepe.com) for the Indian company: "${company}".
Return ONLY a JSON object:
{ "domain": "domain.com" }`;
    try {
      const response = await openai.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [{ role: 'user', content: prompt }],
        response_format: { type: 'json_object' },
        temperature: 0.1
      });
      const res = JSON.parse(response.choices[0].message.content);
      return res.domain || `${company.replace(/\s+/g, '').toLowerCase()}.com`;
    } catch (e) {
      return `${company.replace(/\s+/g, '').toLowerCase()}.com`;
    }
  }

  /**
   * Verifies DNS MX records for email domain.
   */
  static async verifyMx(email) {
    const parts = email.split('@');
    const domain = parts[1];
    if (!domain) return false;
    try {
      const mx = await dnsPromises.resolveMx(domain);
      return mx && mx.length > 0;
    } catch (e) {
      return false;
    }
  }

  /**
   * Queries Hunter.io domain search endpoint.
   */
  static async queryHunterIo(domain, customHunterKey = '') {
    const hunterKey = customHunterKey || process.env.HUNTER_API_KEY;
    if (!hunterKey || hunterKey === 'your_hunter_io_key_optional') return [];
    
    try {
      const url = `https://api.hunter.io/v2/domain-search?domain=${domain}&department=human+resources&api_key=${hunterKey}`;
      const response = await axios.get(url, { timeout: 5000 });
      const emails = response.data?.data?.emails || [];
      return emails.map(e => ({
        name: `${e.first_name || ''} ${e.last_name || ''}`.trim() || 'HR Recruiter',
        title: e.position || 'Talent Acquisition',
        email: e.value,
        source: 'Hunter.io'
      }));
    } catch (e) {
      console.warn('[Hunter.io search query skipped]:', e.message);
      return [];
    }
  }

  /**
   * Queries Google Custom Search for HR recruiters.
   */
  static async queryGoogleSearch(company, domain, customGoogleKey = '', customGoogleCx = '') {
    const searchApiKey = customGoogleKey || process.env.GOOGLE_CUSTOM_SEARCH_API_KEY;
    const cx = customGoogleCx || process.env.GOOGLE_SEARCH_ENGINE_ID;
    if (!searchApiKey || !cx || searchApiKey === 'your_google_api_key' || cx === 'your_cx_id') return [];

    const query = `site:linkedin.com/in "${company}" "HR" OR "Recruiter" OR "Talent Acquisition" email`;
    const url = `https://www.googleapis.com/customsearch/v1?key=${searchApiKey}&cx=${cx}&q=${encodeURIComponent(query)}&num=10`;

    const found = [];
    try {
      const response = await axios.get(url, { timeout: 6000 });
      const items = response.data.items || [];
      const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;

      items.forEach(item => {
        const text = `${item.title} ${item.snippet}`;
        const matches = text.match(emailRegex);
        if (matches) {
          matches.forEach(email => {
            if (email.toLowerCase().includes(domain.toLowerCase())) {
              found.push({
                name: 'HR Recruiter',
                title: 'Talent Acquisition',
                email: email,
                source: 'Google Search'
              });
            }
          });
        }
      });
    } catch (e) {
      console.warn('[HR Google Search query failed]:', e.message);
    }
    return found;
  }

  /**
   * Guesses common email patterns based on company domain.
   */
  static async guessPatterns(company, domain, apiKey) {
    const openai = OpenAiService.getClient(apiKey);
    const prompt = `For the company "${company}" with domain name "${domain}", guess 5 potential HR/recruiting contact emails.
Common corporate patterns: hr@domain, careers@domain, talent@domain, recruitment@domain, hr.team@domain.
Return ONLY a JSON object:
{
  "guesses": [
    { "name": "HR Careers Team", "title": "Careers Desk", "email": "careers@domain" },
    { "name": "Talent Team", "title": "Talent Acquisition", "email": "talent@domain" }
  ]
}
Guess exactly 5 emails. Ensure they use the exact domain: "${domain}".`;

    try {
      const response = await openai.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [{ role: 'user', content: prompt }],
        response_format: { type: 'json_object' },
        temperature: 0.3
      });
      const res = JSON.parse(response.choices[0].message.content);
      return (res.guesses || []).map(g => ({
        ...g,
        source: 'Pattern Guesser'
      }));
    } catch (e) {
      return [
        { name: 'HR Department', title: 'HR General', email: `hr@${domain}`, source: 'Pattern Guesser' },
        { name: 'Careers Team', title: 'Recruiting Desk', email: `careers@${domain}`, source: 'Pattern Guesser' },
        { name: 'Talent Acquisition', title: 'Talent Division', email: `talent@${domain}`, source: 'Pattern Guesser' }
      ];
    }
  }
}

export const hrEmailFinder = HrEmailFinder;
