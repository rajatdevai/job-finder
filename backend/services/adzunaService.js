import axios from 'axios';

/**
 * Service to fetch jobs from Adzuna API (requires App ID & App Key).
 */
export class AdzunaService {
  /**
   * Searches Adzuna job listings.
   * @param {string} keywords 
   * @param {string} [location] 
   * @param {string} [appId] 
   * @param {string} [appKey] 
   * @returns {Promise<Array>} List of job cards
   */
  static async search(keywords, location = '', appId = '', appKey = '') {
    // Fallback to process.env if header keys not provided
    const id = appId || process.env.ADZUNA_APP_ID;
    const key = appKey || process.env.ADZUNA_APP_KEY;

    if (!id || !key || id === 'your_adzuna_app_id' || key === 'your_adzuna_app_key') {
      // Gracefully skip if no credentials configured
      return [];
    }

    // Determine country code based on location string
    let country = 'in'; // Default to India
    const locLower = location.trim().toLowerCase();
    if (locLower) {
      if (locLower.includes('us') || locLower.includes('usa') || locLower.includes('united states') || locLower.includes('york') || locLower.includes('california')) {
        country = 'us';
      } else if (locLower.includes('uk') || locLower.includes('london') || locLower.includes('united kingdom') || locLower.includes('gb')) {
        country = 'gb';
      } else if (locLower.includes('canada') || locLower.includes('ca') || locLower.includes('toronto')) {
        country = 'ca';
      } else if (locLower.includes('germany') || locLower.includes('de') || locLower.includes('berlin')) {
        country = 'de';
      } else if (locLower.includes('australia') || locLower.includes('au') || locLower.includes('sydney')) {
        country = 'au';
      }
    }

    const searchUrl = `https://api.adzuna.com/v1/api/jobs/${country}/search/1?app_id=${id}&app_key=${key}&what=${encodeURIComponent(keywords)}&where=${encodeURIComponent(location)}&content-type=application/json&max_results=15`;
    console.log(`[Adzuna Service] Fetching jobs in country [${country}] from: https://api.adzuna.com/v1/api/jobs/${country}/search/...`);

    const jobs = [];

    try {
      const response = await axios.get(searchUrl, { timeout: 6000 });
      const items = response.data?.results || [];

      items.forEach((item, idx) => {
        // Strip HTML tags from title and description
        const titleClean = (item.title || 'Job Opportunity').replace(/<[^>]*>/g, '').trim();
        const snippetClean = (item.description || '').replace(/<[^>]*>/g, '').trim();
        
        let salaryText = 'Not disclosed';
        if (item.salary_min || item.salary_max) {
          const min = item.salary_min ? Math.round(item.salary_min).toLocaleString() : '';
          const max = item.salary_max ? Math.round(item.salary_max).toLocaleString() : '';
          salaryText = min && max ? `${min} - ${max}` : (min || max);
        }

        jobs.push({
          id: `adzuna-${item.id || idx}-${Date.now()}`,
          title: titleClean,
          company: item.company?.display_name || 'Adzuna Employer',
          location: item.location?.display_name || location || 'India',
          salary: salaryText,
          date_posted: item.created ? new Date(item.created).toLocaleDateString() : 'Recent',
          description_snippet: snippetClean,
          apply_url: item.redirect_url || '',
          source: 'Adzuna'
        });
      });

      console.log(`[Adzuna Service] Successfully fetched ${jobs.length} jobs.`);
    } catch (e) {
      console.warn('[Adzuna Service failed gracefully]:', e.message);
    }

    return jobs;
  }
}

export const adzunaService = AdzunaService;
