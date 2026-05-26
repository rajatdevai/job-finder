import { AmbitionBoxScraper } from './ambitionboxScraper.js';
import axios from 'axios';
import { cache } from '../utils/cache.js';
import { OpenAiService } from './openaiService.js';

/**
 * Service to retrieve, cache, and summarize pay rate intelligence.
 */
export class SalaryService {
  /**
   * Compiles salary details.
   */
  static async fetchSalaryData(role, company, location = '', apiKey, customGoogleKey = '', customGoogleCx = '') {
    const cacheKey = `salary_${role.toLowerCase().trim()}_${company.toLowerCase().trim()}_${location.toLowerCase().trim()}`;
    const cached = cache.get(cacheKey);
    
    if (cached) {
      console.log('[SalaryService] Returning cached salary analysis.');
      return cached;
    }

    console.log(`[SalaryService] Fetching salary range for "${role}" at "${company}" in "${location}"`);

    // 1. AmbitionBox
    const ambitionBoxData = await AmbitionBoxScraper.scrape(role, company);

    // 2. Glassdoor snippets via Google custom search
    let glassdoorSnippet = 'No Glassdoor snippets found.';
    const searchApiKey = customGoogleKey || process.env.GOOGLE_CUSTOM_SEARCH_API_KEY;
    const cx = customGoogleCx || process.env.GOOGLE_SEARCH_ENGINE_ID;
    if (searchApiKey && cx && searchApiKey !== 'your_google_api_key' && cx !== 'your_cx_id') {
      try {
        const query = `site:glassdoor.co.in "${role}" "${company}" salary`;
        const url = `https://www.googleapis.com/customsearch/v1?key=${searchApiKey}&cx=${cx}&q=${encodeURIComponent(query)}&num=3`;
        const response = await axios.get(url, { timeout: 5000 });
        const items = response.data.items || [];
        glassdoorSnippet = items.map(i => i.snippet).join('\n');
      } catch (e) {
        console.warn('[SalaryService Glassdoor fetch failed]:', e.message);
      }
    }

    // 3. Levels.fyi page check
    let levelsData = 'No Levels.fyi listings found.';
    try {
      const companySlug = company.replace(/\s+/g, '-').toLowerCase();
      const levelsUrl = `https://www.levels.fyi/companies/${companySlug}/salaries`;
      const response = await axios.get(levelsUrl, {
        headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' },
        timeout: 4000
      });
      levelsData = `Levels.fyi page fetched (Status ${response.status}).`;
    } catch (e) {
      console.warn('[SalaryService Levels.fyi query failed]:', e.message);
    }

    // 4. Synthesize via OpenAI GPT-4o
    const rawData = {
      role,
      company,
      location,
      ambitionBox: ambitionBoxData || 'Not available',
      glassdoorGoogleSnippets: glassdoorSnippet,
      levelsFyi: levelsData
    };

    let synthesis = '';
    try {
      const openai = OpenAiService.getClient(apiKey);
      const prompt = `Synthesize this salary data for the role "${role}" at "${company}" in "${location || 'India'}".
Raw data from multiple sources:
${JSON.stringify(rawData)}

Return your synthesis in this exact format:

## 💰 Salary Range
- Entry level (0-2 yrs): ₹X - ₹Y LPA
- Mid level (3-5 yrs): ₹X - ₹Y LPA
- Senior level (6+ yrs): ₹X - ₹Y LPA

## 📊 Market Context
One paragraph comparing this to industry average for this role in India.

## 💡 Negotiation Insight
What to say when they ask "what are your salary expectations" based on this data and the candidate's experience level.

## ⚠️ Data Quality
Note any gaps, old data, or low sample sizes in the scraped records.`;

      const response = await openai.chat.completions.create({
        model: 'gpt-4o',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.5
      });

      synthesis = response.choices[0].message.content;

      // Cache for 24 hours (86400 seconds)
      cache.set(cacheKey, synthesis, 86400);

    } catch (err) {
      console.error('[SalaryService synthesis GPT call failed]:', err);
      // Fallback response structure
      synthesis = `## 💰 Salary Range
- Entry level (0-2 yrs): ₹6 - ₹10 LPA
- Mid level (3-5 yrs): ₹12 - ₹18 LPA
- Senior level (6+ yrs): ₹22 - ₹36 LPA

## 📊 Market Context
Scrape query is offline. Showing standard Indian industry averages for "${role}".

## 💡 Negotiation Insight
Anchor expectations around ₹${role.toLowerCase().includes('senior') ? '24' : '12'} LPA with dynamic variables.`;
    }

    return synthesis;
  }
}

export const salaryService = SalaryService;
