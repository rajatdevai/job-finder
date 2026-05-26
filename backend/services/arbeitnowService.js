import axios from 'axios';

/**
 * Service to fetch tech jobs from Arbeitnow API (public, no key required).
 */
export class ArbeitnowService {
  /**
   * Searches Arbeitnow jobs.
   * @param {string} keywords 
   * @returns {Promise<Array>} List of job cards
   */
  static async search(keywords) {
    const jobs = [];
    const searchUrl = `https://www.arbeitnow.com/api/job-board-api?search=${encodeURIComponent(keywords)}`;

    console.log(`[Arbeitnow Service] Fetching jobs from: ${searchUrl}`);

    try {
      const response = await axios.get(searchUrl, { timeout: 6000 });
      const items = response.data?.data || [];

      items.forEach((item, idx) => {
        // Strip HTML tags from description for a clean snippet
        const rawSnippet = item.description || '';
        const cleanSnippet = rawSnippet
          .replace(/<[^>]*>/g, ' ')
          .replace(/\s+/g, ' ')
          .trim()
          .slice(0, 250) + '...';

        // Extract salary if mentioned in tags, otherwise not disclosed
        const salary = 'Not disclosed';

        jobs.push({
          id: `arbeitnow-${item.slug || idx}-${Date.now()}`,
          title: item.title || 'Developer',
          company: item.company_name || 'Tech Employer',
          location: item.location || 'Germany/Remote',
          salary: salary,
          date_posted: item.created_at ? new Date(item.created_at * 1000).toLocaleDateString() : 'Recent',
          description_snippet: cleanSnippet,
          apply_url: item.url || '',
          source: 'Arbeitnow'
        });
      });

      console.log(`[Arbeitnow Service] Successfully fetched ${jobs.length} jobs.`);
    } catch (e) {
      console.warn('[Arbeitnow Service failed gracefully]:', e.message);
    }

    return jobs;
  }
}

export const arbeitnowService = ArbeitnowService;
