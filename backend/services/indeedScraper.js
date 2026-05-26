import axios from 'axios';
import * as cheerio from 'cheerio';

/**
 * Scraper class for fetching job listings from Indeed via RSS feed and HTML scraping.
 */
export class IndeedScraper {
  /**
   * Searches Indeed listings.
   * @param {string} keywords 
   * @param {string} [location] 
   * @returns {Promise<Array>} List of job objects
   */
  static async search(keywords, location = '') {
    const jobs = [];
    const headers = {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      'Accept-Language': 'en-US,en;q=0.9',
      'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8'
    };

    // 1. Try RSS feed first (highly reliable, no CF block)
    try {
      const rssUrl = `https://www.indeed.com/rss?q=${encodeURIComponent(keywords)}&l=${encodeURIComponent(location)}&sort=date&limit=25`;
      console.log(`[Indeed RSS] Fetching from: ${rssUrl}`);
      
      const response = await axios.get(rssUrl, { headers, timeout: 5000 });
      const $ = cheerio.load(response.data, { xmlMode: true });

      $('item').each((i, el) => {
        const titleText = $(el).find('title').text() || '';
        const link = $(el).find('link').text() || '';
        const desc = $(el).find('description').text() || '';
        const pubDate = $(el).find('pubDate').text() || '';

        // Indeed RSS title pattern is usually: "Job Title - Company - Location"
        const parts = titleText.split(' - ');
        const title = parts[0]?.trim() || titleText;
        const company = parts[1]?.trim() || 'Indeed Employer';
        const jobLoc = parts[2]?.trim() || location || 'India';

        jobs.push({
          id: `indeed-rss-${i}-${Date.now()}`,
          title,
          company,
          location: jobLoc,
          salary: 'Not disclosed',
          date_posted: pubDate ? new Date(pubDate).toLocaleDateString() : 'Recent',
          description_snippet: cheerio.load(desc).text().trim(),
          apply_url: link,
          source: 'Indeed'
        });
      });

      if (jobs.length > 0) {
        console.log(`[Indeed RSS] Successfully found ${jobs.length} jobs.`);
        return jobs;
      }
    } catch (e) {
      console.warn('[Indeed RSS Scrape Error]:', e.message);
    }

    // 2. Fallback to direct HTML scrape if RSS returns zero results
    try {
      const scrapeUrl = `https://in.indeed.com/jobs?q=${encodeURIComponent(keywords)}&l=${encodeURIComponent(location)}&sort=date`;
      console.log(`[Indeed Scrape] Falling back to direct HTML: ${scrapeUrl}`);

      const response = await axios.get(scrapeUrl, { headers, timeout: 8000 });
      const $ = cheerio.load(response.data);

      $('.job_seen_beacon').each((i, el) => {
        const titleEl = $(el).find('h2.jobTitle a');
        const title = titleEl.text().trim();
        const relativeUrl = titleEl.attr('href');
        const apply_url = relativeUrl ? `https://in.indeed.com${relativeUrl}` : '';
        const company = $(el).find('[data-testid="company-name"]').text().trim() || 'Indeed Employer';
        const jobLoc = $(el).find('[data-testid="text-location"]').text().trim() || location || 'India';
        const salary = $(el).find('.salary-snippet-container').text().trim() || $(el).find('.estimated-salary').text().trim() || 'Not disclosed';
        const snippet = $(el).find('.job-snippet').text().trim() || '';

        if (title && apply_url) {
          jobs.push({
            id: `indeed-direct-${i}-${Date.now()}`,
            title,
            company,
            location: jobLoc,
            salary,
            date_posted: 'Recent',
            description_snippet: snippet,
            apply_url,
            source: 'Indeed'
          });
        }
      });
      console.log(`[Indeed Direct Scrape] Scraped ${jobs.length} jobs.`);
    } catch (e) {
      console.warn('[Indeed Direct Scrape Error]:', e.message);
    }

    return jobs;
  }
}
