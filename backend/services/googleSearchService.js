import axios from 'axios';

/**
 * Service to execute job discover query searches via Google Custom Search API
 * and parse results using AI for premium authenticity and structure.
 */
export class GoogleSearchService {
  /**
   * Discovers job listings via Google Search.
   * @param {string} keywords 
   * @param {string} [location] 
   * @param {string} [customApiKey]
   * @param {string} [customCx]
   * @param {string} [openaiApiKey]
   * @returns {Promise<Array>} List of job cards
   */
  static async searchJobs(keywords, location = '', customApiKey = '', customCx = '', openaiApiKey = '') {
    const apiKey = customApiKey || process.env.GOOGLE_CUSTOM_SEARCH_API_KEY;
    const cx = customCx || process.env.GOOGLE_SEARCH_ENGINE_ID;

    if (!apiKey || !cx || apiKey === 'your_google_api_key' || cx === 'your_cx_id') {
      console.warn('[GoogleSearchService] Missing GOOGLE_CUSTOM_SEARCH_API_KEY or GOOGLE_SEARCH_ENGINE_ID. Skipping Google search.');
      return [];
    }

    const query = `${keywords} jobs ${location} site:linkedin.com/jobs OR site:careers.company.com OR site:naukri.com/job-listings OR site:greenhouse.io OR site:lever.co`;
    const url = `https://www.googleapis.com/customsearch/v1?key=${apiKey}&cx=${cx}&q=${encodeURIComponent(query)}&num=10`;

    try {
      console.log(`[GoogleSearchService] Querying custom search engine for: "${query}"`);
      const response = await axios.get(url, { timeout: 6000 });
      const items = response.data.items || [];

      // Parse findings with AI for highly accurate company name and job details, or fallback to heuristics
      return await this.parseResultsWithAi(items, location, openaiApiKey);
    } catch (e) {
      console.warn('[GoogleSearchService error]:', e.message);
      return [];
    }
  }

  /**
   * Structures search results using GPT-4o-mini to act as a smart reader.
   */
  static async parseResultsWithAi(items, location, openaiApiKey) {
    if (!openaiApiKey || items.length === 0) {
      return this.parseResultsHeuristically(items, location);
    }

    try {
      const { OpenAiService } = await import('./openaiService.js');
      const openai = OpenAiService.getClient(openaiApiKey);

      const itemsForPrompt = items.map((item, idx) => ({
        index: idx,
        title: item.title,
        snippet: item.snippet,
        link: item.link
      }));

      const prompt = `You are an expert job board parser.
Given these raw Google Custom Search result items (which contain job titles, snippets, and page links), parse and structure them into a clean JSON list of jobs.

Return ONLY a JSON object in this exact format:
{
  "jobs": [
    {
      "title": "Exact Job Title (e.g. Senior React Developer)",
      "company": "Exact Company Name (e.g. Acme Corp)",
      "location": "City or Country (e.g. Bangalore, India or Remote)",
      "salary": "Salary if mentioned, or 'Not disclosed'",
      "description_snippet": "A clean 1-2 sentence description of the requirements/role",
      "apply_url": "The link of the corresponding item"
    }
  ]
}

If an item is not actually a job posting (e.g. it is a blog post, general news, login page, or resume template), filter it out and do not include it.

Google Search Results:
${JSON.stringify(itemsForPrompt)}`;

      const response = await openai.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [{ role: 'user', content: prompt }],
        response_format: { type: 'json_object' },
        temperature: 0.1
      });

      const result = JSON.parse(response.choices[0].message.content);
      const parsedJobs = result.jobs || [];

      return parsedJobs.map((job, idx) => ({
        id: `google-ai-${idx}-${Date.now()}`,
        title: job.title || 'Developer Opportunity',
        company: job.company || 'Company Careers Site',
        location: job.location || location || 'India',
        salary: job.salary || 'Not disclosed',
        date_posted: 'Recent',
        description_snippet: job.description_snippet || '',
        apply_url: job.apply_url || '',
        source: 'Google Search'
      }));

    } catch (e) {
      console.warn('[GoogleSearchService AI parsing failed, falling back to heuristics]:', e.message);
      return this.parseResultsHeuristically(items, location);
    }
  }

  /**
   * Fallback heuristic parser if OpenAI keys are absent or failed.
   */
  static parseResultsHeuristically(items, location) {
    const jobs = [];

    items.forEach((item, idx) => {
      const titleText = item.title || '';
      const link = item.link || '';
      const snippet = item.snippet || '';

      let company = 'Company Careers';
      let title = titleText;

      const splitters = [' - ', ' | ', ' : '];
      for (const splitter of splitters) {
        if (titleText.includes(splitter)) {
          const parts = titleText.split(splitter);
          title = parts[0]?.trim();
          company = parts[1]?.trim();
          break;
        }
      }

      title = title.replace(/\b(hiring|jobs|vacancy|opportunities)\b/gi, '').trim();

      jobs.push({
        id: `google-heur-${idx}-${Date.now()}`,
        title: title || titleText,
        company: company || 'Recruiter Hub',
        location: location || 'India',
        salary: 'Not disclosed',
        date_posted: 'Recent',
        description_snippet: snippet,
        apply_url: link,
        source: 'Google Search'
      });
    });

    return jobs;
  }
}

export const googleSearchService = GoogleSearchService;
