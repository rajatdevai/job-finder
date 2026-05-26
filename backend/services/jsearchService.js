import axios from 'axios';

/**
 * Service to fetch jobs from JSearch API via RapidAPI.
 */
export class JsearchService {
  /**
   * Searches JSearch job listings.
   * @param {string} keywords 
   * @param {string} [location] 
   * @param {string} [rapidApiKey] 
   * @returns {Promise<Array>} List of job cards
   */
  static async search(keywords, location = '', rapidApiKey = '') {
    const key = rapidApiKey || process.env.JSEARCH_API_KEY;

    if (!key || key === 'your_jsearch_rapidapi_key') {
      // Gracefully skip if no key provided
      return [];
    }

    const searchQuery = location ? `${keywords} in ${location}` : keywords;
    const searchUrl = `https://jsearch.p.rapidapi.com/search?query=${encodeURIComponent(searchQuery)}&page=1&num_pages=1`;

    console.log(`[JSearch Service] Querying JSearch via RapidAPI for: "${searchQuery}"`);

    const headers = {
      'X-RapidAPI-Key': key,
      'X-RapidAPI-Host': 'jsearch.p.rapidapi.com'
    };

    const jobs = [];

    try {
      const response = await axios.get(searchUrl, { headers, timeout: 8000 });
      const items = response.data?.data || [];

      items.forEach((item, idx) => {
        let jobLoc = 'Remote';
        if (item.job_city || item.job_country) {
          const parts = [item.job_city, item.job_state, item.job_country].filter(Boolean);
          jobLoc = parts.join(', ');
        }

        let salaryText = 'Not disclosed';
        if (item.job_min_salary || item.job_max_salary) {
          const currency = item.job_salary_currency || '$';
          const min = item.job_min_salary ? Math.round(item.job_min_salary).toLocaleString() : '';
          const max = item.job_max_salary ? Math.round(item.job_max_salary).toLocaleString() : '';
          salaryText = min && max ? `${currency}${min} - ${currency}${max}` : `${currency}${min || max}`;
        }

        jobs.push({
          id: `jsearch-${item.job_id || idx}-${Date.now()}`,
          title: item.job_title || 'Developer Opportunity',
          company: item.employer_name || 'Employer',
          location: jobLoc,
          salary: salaryText,
          date_posted: item.job_posted_at_datetime ? new Date(item.job_posted_at_datetime).toLocaleDateString() : 'Recent',
          description_snippet: item.job_description ? item.job_description.slice(0, 250) + '...' : '',
          apply_url: item.job_apply_link || '',
          source: 'JSearch (Google Jobs/LinkedIn)'
        });
      });

      console.log(`[JSearch Service] Successfully fetched ${jobs.length} jobs.`);
    } catch (e) {
      console.warn('[JSearch Service failed gracefully]:', e.message);
    }

    return jobs;
  }
}

export const jsearchService = JsearchService;
