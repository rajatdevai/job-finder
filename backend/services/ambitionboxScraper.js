import axios from 'axios';
import * as cheerio from 'cheerio';

/**
 * Scraper class for AmbitionBox salary details page.
 */
export class AmbitionBoxScraper {
  /**
   * Helper to convert strings to hyphenated slugs.
   */
  static slugify(str) {
    return str
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)+/g, '');
  }

  /**
   * Scrapes salary detail ranges.
   * @param {string} role 
   * @param {string} company 
   * @returns {Promise<object|null>} Salary details or null if block/fail
   */
  static async scrape(role, company) {
    const roleSlug = this.slugify(role);
    const companySlug = this.slugify(company);
    const url = `https://www.ambitionbox.com/salaries/${roleSlug}-salary-in-${companySlug}`;

    console.log(`[AmbitionBox Scraper] Crawling salary page: ${url}`);

    const headers = {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      'Accept-Language': 'en-US,en;q=0.9',
      'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,image/apng,*/*;q=0.8',
      'Referer': 'https://www.ambitionbox.com/'
    };

    try {
      const response = await axios.get(url, { headers, timeout: 5000 });
      const $ = cheerio.load(response.data);

      const minSalary = $('.min-salary').first().text().trim() || $('.salary-range .min').text().trim();
      const maxSalary = $('.max-salary').first().text().trim() || $('.salary-range .max').text().trim();
      const averageSalary = $('.average-salary').first().text().trim() || $('.average-val').text().trim();
      const sampleSize = $('.salary-records').first().text().trim() || $('.sample-size').text().trim();

      if (minSalary || maxSalary || averageSalary) {
        return {
          min: minSalary,
          max: maxSalary,
          average: averageSalary,
          samples: sampleSize || '10+ salaries',
          source: 'AmbitionBox'
        };
      }
    } catch (e) {
      console.warn('[AmbitionBox Scraper failed gracefully]:', e.message);
    }
    return null;
  }
}
