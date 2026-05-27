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
   * Helper to check if a location is in India or a general remote role that does not exclude India.
   * @param {string} location 
   * @returns {boolean} True if in India or remote-friendly
   */
  static isInIndia(location) {
    if (!location) return true; // If not specified, keep it
    const loc = location.toLowerCase().trim();
    
    // Explicit Indian indicators (cities, states, regions)
    const indiaKeywords = [
      'india', 'bangalore', 'bengaluru', 'mumbai', 'pune', 'delhi', 'ncr', 'noida', 
      'gurgaon', 'gurugram', 'hyderabad', 'chennai', 'kolkata', 'ahmedabad', 'jaipur', 
      'chandigarh', 'cochin', 'kochi', 'trivandrum', 'thiruvananthapuram', 'coimbatore', 
      'indore', 'hyderbad', 'up', 'mp', 'maharashtra', 'karnataka', 'haryana', 'punjab'
    ];

    // Check if it has any explicit Indian city/state/country keyword
    const hasIndiaKeyword = indiaKeywords.some(k => {
      const regex = new RegExp(`\\b${k}\\b`, 'i');
      return regex.test(loc);
    });

    if (hasIndiaKeyword) return true;

    // Check if the location is a comma-separated string ending with country code "in"
    const parts = loc.split(/[\s,]+/);
    if (parts.includes('in') || parts.includes('ind')) {
      return true;
    }

    // Remote jobs are acceptable unless they specify a foreign region/country
    const isRemote = loc.includes('remote');
    const foreignKeywords = [
      'usa', 'us', 'united states', 'uk', 'united kingdom', 'london', 'germany', 'deutschland', 
      'berlin', 'munich', 'canada', 'toronto', 'vancouver', 'australia', 'sydney', 'melbourne', 
      'singapore', 'dubai', 'uae', 'united arab emirates', 'france', 'paris', 'netherlands', 
      'amsterdam', 'poland', 'japan', 'tokyo', 'sweden', 'stockholm', 'switzerland', 'zurich',
      'brazil', 'worldwide', 'americas', 'europe', 'israel', 'latam', 'emea', 'apac'
    ];

    const hasForeignKeyword = foreignKeywords.some(k => {
      const regex = new RegExp(`\\b${k}\\b`, 'i');
      return regex.test(loc);
    });

    if (isRemote && !hasForeignKeyword) {
      return true;
    }

    return false;
  }

  /**
   * Helper to check if a date is under 1 month ago.
   * @param {string} dateStr 
   * @returns {boolean} True if recent or under 30 days
   */
  static isRecentUnderOneMonth(dateStr) {
    if (!dateStr || dateStr === 'Recent') return true;
    try {
      const postDate = new Date(dateStr);
      if (isNaN(postDate.getTime())) return true;
      const diffTime = Math.abs(new Date() - postDate);
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      return diffDays <= 30;
    } catch (e) {
      return true;
    }
  }

  /**
   * Helper to check if a job's title is appropriate for the candidate's years of experience.
   * @param {string} title 
   * @param {number} experienceYears 
   * @returns {boolean} True if appropriate
   */
  static isAppropriateLevel(title, experienceYears = 1) {
    if (!title) return true;
    const t = title.toLowerCase();
    const exp = Number(experienceYears) || 1;

    // Hard exclusion lists based on experience brackets
    if (exp < 3) {
      // Junior/Entry level (0-2 years): No senior, staff, principal, lead, manager, architect, director, etc.
      const exclusions = ['senior', 'sr', 'staff', 'principal', 'lead', 'head', 'architect', 'manager', 'director', 'vp', 'cto', 'chief'];
      return !exclusions.some(word => {
        const regex = new RegExp(`\\b${word}\\b`, 'i');
        return regex.test(t);
      });
    } else if (exp < 5) {
      // Mid level (3-4 years): Can do senior, but no staff, principal, lead, manager, architect, director, vp, cto
      const exclusions = ['staff', 'principal', 'lead', 'head', 'architect', 'manager', 'director', 'vp', 'cto', 'chief'];
      return !exclusions.some(word => {
        const regex = new RegExp(`\\b${word}\\b`, 'i');
        return regex.test(t);
      });
    } else if (exp < 8) {
      // Senior level (5-7 years): Can do senior and lead, but no principal, director, vp, cto
      const exclusions = ['principal', 'director', 'vp', 'cto', 'chief'];
      return !exclusions.some(word => {
        const regex = new RegExp(`\\b${word}\\b`, 'i');
        return regex.test(t);
      });
    }

    return true;
  }

  /**
   * Ranks job listings based on candidate's skills and profile.
   * @param {Array} jobs 
   * @param {object} resumeContext 
   * @param {string} apiKey 
   */
  static async rankJobs(jobs, resumeContext, apiKey) {
    if (!jobs || jobs.length === 0) return [];

    const candidateExp = resumeContext?.total_experience_years || 1;

    // 1. Clean and filter the jobs in Javascript first based on location, recency, and experience level
    const preFilteredJobs = jobs.filter(j => {
      // A. Check Location (Must be in India or generic remote)
      if (!JobService.isInIndia(j.location)) return false;

      // B. Check Recency (Must be under 1 month)
      if (!JobService.isRecentUnderOneMonth(j.date_posted)) return false;

      // C. Check Experience Level match
      if (!JobService.isAppropriateLevel(j.title, candidateExp)) return false;

      return true;
    });

    if (preFilteredJobs.length === 0) return [];
    
    if (!resumeContext || !apiKey) {
      // Default fallback when AI ranking is unavailable: already pre-filtered!
      // Sort by date_posted (newest/earliest first)
      const sorted = preFilteredJobs.sort((a, b) => {
        if (a.date_posted === 'Recent' && b.date_posted !== 'Recent') return -1;
        if (a.date_posted !== 'Recent' && b.date_posted === 'Recent') return 1;
        if (a.date_posted === 'Recent' && b.date_posted === 'Recent') return 0;
        return new Date(b.date_posted) - new Date(a.date_posted);
      });

      return sorted.map(j => ({
        ...j,
        relevance_score: 7,
        match_reason: 'Resume context or API Key not available. Applied location (India), level, and recency filters.'
      }));
    }

    try {
      const openai = OpenAiService.getClient(apiKey);

      // Compress and pass location and date_posted for the top 30 filtered jobs to the AI model
      const jobsForPrompt = preFilteredJobs.slice(0, 30).map(j => ({
        id: j.id,
        title: j.title,
        company: j.company,
        location: j.location || 'India',
        date_posted: j.date_posted || 'Recent',
        snippet: j.description_snippet || ''
      }));

      const candidateProfile = {
        title: resumeContext.current_title || '',
        skills: resumeContext.skills || [],
        tech_stack: resumeContext.tech_stack || [],
        experience_years: candidateExp
      };

      const currentDate = new Date().toDateString();

      const prompt = `Given this candidate profile:
${JSON.stringify(candidateProfile)}

You are an expert AI recruiter matching jobs for candidates in India. Rank the following job listings from most to least relevant based on candidate profile and the STRICT instructions below:

STRICT FILTERING & RECOMMENDATION RULES:
1. LOCATION RULE: Do NOT suggest or rank jobs with a location outside of India. If a job's location is explicitly outside of India (e.g. USA, UK, Germany, Canada, Europe, Brazil, etc.), you MUST assign a relevance_score of 0 and a match_reason stating "Location is outside of India". (Remote jobs that allow working from India are acceptable).
2. EXPERIENCE LEVEL RULE: The candidate has ${candidateExp} years of experience. Ensure the job matches this level. Do NOT recommend senior/staff/lead/architect roles that exceed this level (assign a relevance_score of 0 and match_reason stating "Requires more experience").
3. RECENCY RULE: Only suggest job vacancies that are recent (posted under 1 month ago / under 30 days relative to today). If a job is older than 1 month, assign a relevance_score of 0 and a match_reason stating "Posted more than 1 month ago".
4. NEWEST PRIORITY: Among the eligible jobs, prioritize and suggest the earliest/newest job vacancies (most recently posted relative to today).
5. ELIGIBLE JOBS SCORING: For jobs that match the candidate and satisfy the rules, score them from 1 to 10 for relevance. Do not assign 0 unless they violate these strict rules.

Current Date: ${currentDate}

Return ONLY a JSON object containing a "ranked" array.
Format:
{
  "ranked": [
    {
      "id": "job_id",
      "relevance_score": 8.5,
      "match_reason": "Matched React and Node.js skills, matches title, located in India, posted recently."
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

      // Map scores back to the pre-filtered jobs
      const rankedJobs = preFilteredJobs.map(job => {
        const rankInfo = rankedItems.find(r => r.id === job.id);
        // If it wasn't scored by the LLM (because it was past index 30), default to a very low score so it doesn't rank high
        return {
          ...job,
          relevance_score: rankInfo ? rankInfo.relevance_score : 2,
          match_reason: rankInfo ? rankInfo.match_reason : 'Matches filters but not ranked by AI.'
        };
      });

      // Filter out jobs with a score of 0 or lower (unrecommended)
      const finalJobs = rankedJobs.filter(job => job.relevance_score > 0);

      // Sort by relevance_score descending
      return finalJobs.sort((a, b) => b.relevance_score - a.relevance_score);

    } catch (err) {
      console.error('[JobService.rankJobs error]:', err);
      // Fallback in case of error: already pre-filtered!
      return preFilteredJobs.map(j => ({
        ...j,
        relevance_score: 6,
        match_reason: 'Successfully fetched; AI scoring temporarily offline. Location, level, and recency filters applied.'
      }));
    }
  }
}

export const jobService = JobService;
