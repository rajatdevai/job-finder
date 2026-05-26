import axios from 'axios';

/**
 * Service to fetch remote tech jobs from Remotive API (public, no key required).
 */
export class RemotiveService {
  /**
   * Searches Remotive remote jobs.
   * @param {string} keywords 
   * @returns {Promise<Array>} List of job cards
   */
  static async search(keywords) {
    const jobs = [];
    const searchUrl = `https://remotive.com/api/remote-jobs?search=${encodeURIComponent(keywords)}&limit=20`;

    console.log(`[Remotive Service] Fetching remote jobs from: ${searchUrl}`);

    try {
      const response = await axios.get(searchUrl, { timeout: 6000 });
      const items = response.data?.jobs || [];

      items.forEach((item, idx) => {
        // Strip HTML tags from description for a clean snippet
        const rawSnippet = item.description || '';
        const cleanSnippet = rawSnippet
          .replace(/<[^>]*>/g, ' ')
          .replace(/\s+/g, ' ')
          .trim()
          .slice(0, 250) + '...';

        jobs.push({
          id: `remotive-${item.id || idx}-${Date.now()}`,
          title: item.title || 'Software Engineer',
          company: item.company_name || 'Remote Employer',
          location: item.candidate_required_location || 'Remote',
          salary: item.salary || 'Not disclosed',
          date_posted: item.publication_date ? new Date(item.publication_date).toLocaleDateString() : 'Recent',
          description_snippet: cleanSnippet,
          apply_url: item.url || '',
          source: 'Remotive'
        });
      });

      console.log(`[Remotive Service] Successfully fetched ${jobs.length} remote jobs.`);
    } catch (e) {
      console.warn('[Remotive Service failed gracefully]:', e.message);
    }

    return jobs;
  }
}

export const remotiveService = RemotiveService;
