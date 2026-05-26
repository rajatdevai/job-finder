import axios from 'axios';
import * as cheerio from 'cheerio';

/**
 * Scraper class for fetching job listings from Naukri.com.
 */
export class NaukriScraper {
  /**
   * Searches Naukri.com listings.
   * @param {string} keywords 
   * @param {string} [location] 
   * @returns {Promise<Array>} List of job objects
   */
  static async search(keywords, location = '') {
    const jobs = [];
    const slugKeywords = keywords.trim().replace(/\s+/g, '-').toLowerCase();
    const slugLocation = location ? location.trim().replace(/\s+/g, '-').toLowerCase() : 'india';
    const scrapeUrl = `https://www.naukri.com/${slugKeywords}-jobs-in-${slugLocation}`;

    console.log(`[Naukri Scraper] Fetching from: ${scrapeUrl}`);

    const headers = {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Chrome/120.0.0.0 Safari/537.36',
      'Accept-Language': 'en-US,en;q=0.9',
      'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,image/apng,*/*;q=0.8',
      'Referer': 'https://www.naukri.com/',
      'Accept-Encoding': 'gzip, deflate, br'
    };

    try {
      // Delay request for 3 seconds to avoid rate limiting
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      const response = await axios.get(scrapeUrl, { headers, timeout: 8000 });
      const $ = cheerio.load(response.data);

      $('.srp-jobtuple-wrapper').each((i, el) => {
        const title = $(el).find('a.title').text().trim();
        const apply_url = $(el).find('a.title').attr('href') || '';
        const company = $(el).find('.comp-name').text().trim() || 'Naukri Employer';
        const jobLoc = $(el).find('.locWdth').text().trim() || location || 'India';
        const salary = $(el).find('.salary').text().trim() || 'Not disclosed';
        const snippet = $(el).find('.job-desc').text().trim() || '';

        if (title && apply_url) {
          jobs.push({
            id: `naukri-${i}-${Date.now()}`,
            title,
            company,
            location: jobLoc,
            salary,
            date_posted: 'Recent',
            description_snippet: snippet,
            apply_url,
            source: 'Naukri.com'
          });
        }
      });

      console.log(`[Naukri Scraper] Successfully parsed ${jobs.length} jobs.`);
    } catch (e) {
      console.warn('[Naukri Scraper failed gracefully]:', e.message);
    }

    return jobs;
  }
}
