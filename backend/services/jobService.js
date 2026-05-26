import { IndeedScraper } from './indeedScraper.js';
import { NaukriScraper } from './naukriScraper.js';
import { GoogleSearchService } from './googleSearchService.js';
import { RemotiveService } from './remotiveService.js';
import { ArbeitnowService } from './arbeitnowService.js';
import { AdzunaService } from './adzunaService.js';
import { JsearchService } from './jsearchService.js';
import { cache } from '../utils/cache.js';
import { OpenAiService } from './openaiService.js';

/**
 * Service to aggregate, filter, cache, and rank job opportunities.
 */
export class JobService {
  /**
   * Searches across all platforms, deduplicates, and caches the result.
   * @param {string} keywords 
   * @param {string} [location] 
   * @param {object} [config] Custom provider configuration keys
   */
  static async searchAllSources(keywords, location = '', config = {}) {
    const { googleKey, googleCx, adzunaId, adzunaKey, jsearchKey, openaiKey } = config;

    const cacheKey = `jobs_${keywords.trim().toLowerCase()}_${location.trim().toLowerCase()}`;
    const cachedResults = cache.get(cacheKey);

    if (cachedResults) {
      console.log(`[JobService] Returning ${cachedResults.length} cached job results.`);
      return cachedResults;
    }

    console.log(`[JobService] Querying job listings from all sources for "${keywords}" in "${location}"`);
    
    // Call in parallel using Promise.allSettled to prevent failures in one service from breaking others
    const searchPromises = [
      RemotiveService.search(keywords),
      ArbeitnowService.search(keywords),
      GoogleSearchService.searchJobs(keywords, location, googleKey, googleCx, openaiKey),
      AdzunaService.search(keywords, location, adzunaId, adzunaKey),
      JsearchService.search(keywords, location, jsearchKey),
      IndeedScraper.search(keywords, location),
      NaukriScraper.search(keywords, location)
    ];

    const results = await Promise.allSettled(searchPromises);
    let allJobs = [];

    results.forEach((res, idx) => {
      if (res.status === 'fulfilled' && Array.isArray(res.value)) {
        allJobs = [...allJobs, ...res.value];
      } else {
        console.warn(`Job Provider #${idx} failed:`, res.reason);
      }
    });

    // Deduplicate jobs by matching apply_url or title+company
    const seenUrls = new Set();
    const seenTitles = new Set();
    const uniqueJobs = [];

    for (const job of allJobs) {
      const urlKey = job.apply_url?.toLowerCase().trim();
      const matchKey = `${job.title?.toLowerCase().trim()}_${job.company?.toLowerCase().trim()}`;

      if (urlKey && seenUrls.has(urlKey)) continue;
      if (seenTitles.has(matchKey)) continue;

      if (urlKey) seenUrls.add(urlKey);
      seenTitles.add(matchKey);
      uniqueJobs.push(job);
    }

    // Cache the unique jobs list for 30 minutes (1800 seconds)
    cache.set(cacheKey, uniqueJobs, 1800);
    console.log(`[JobService] Aggregated and cached ${uniqueJobs.length} unique jobs.`);
    return uniqueJobs;
  }

  /**
   * Ranks job listings based on candidate's skills and profile.
   * @param {Array} jobs 
   * @param {object} resumeContext 
   * @param {string} apiKey 
   */
  static async rankJobs(jobs, resumeContext, apiKey) {
    if (!jobs || jobs.length === 0) return [];
    
    if (!resumeContext || !apiKey) {
      // Default return without relevance score if no resume or key is present
      return jobs.map(j => ({
        ...j,
        relevance_score: 7,
        match_reason: 'Resume context or API Key not available to calculate alignment.'
      }));
    }

    try {
      const openai = OpenAiService.getClient(apiKey);

      // Create a compressed version of jobs to fit GPT token limits
      const jobsForPrompt = jobs.slice(0, 15).map(j => ({
        id: j.id,
        title: j.title,
        company: j.company,
        snippet: j.description_snippet || ''
      }));

      const candidateProfile = {
        title: resumeContext.current_title || '',
        skills: resumeContext.skills || [],
        tech_stack: resumeContext.tech_stack || [],
        experience_years: resumeContext.total_experience_years || 0
      };

      const prompt = `Given this candidate profile:
${JSON.stringify(candidateProfile)}

Rank these job listings from most to least relevant.
Score each 1-10 for relevance.
Return ONLY a JSON object containing a "ranked" array.
Format:
{
  "ranked": [
    {
      "id": "job_id",
      "relevance_score": 8.5,
      "match_reason": "Matched React and Node.js skills, matches title"
    }
  ]
}

Jobs List:
${JSON.stringify(jobsForPrompt)}`;

      const response = await openai.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [{ role: 'user', content: prompt }],
        response_format: { type: 'json_object' },
        temperature: 0.2
      });

      const parsedRanking = JSON.parse(response.choices[0].message.content);
      const rankedItems = parsedRanking.ranked || [];

      // Map scores back to the original jobs
      const rankedJobs = jobs.map(job => {
        const rankInfo = rankedItems.find(r => r.id === job.id);
        return {
          ...job,
          relevance_score: rankInfo ? rankInfo.relevance_score : 5,
          match_reason: rankInfo ? rankInfo.match_reason : 'Partial match with standard relevance.'
        };
      });

      // Sort by relevance_score descending
      return rankedJobs.sort((a, b) => b.relevance_score - a.relevance_score);

    } catch (err) {
      console.error('[JobService.rankJobs error]:', err);
      // Fallback
      return jobs.map(j => ({
        ...j,
        relevance_score: 6,
        match_reason: 'Successfully fetched; AI scoring temporarily offline.'
      }));
    }
  }
}

export const jobService = JobService;
