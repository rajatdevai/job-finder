import React, { useState } from 'react';
import { useJobStore } from '../store/jobStore';
import { useSettingsStore } from '../store/settingsStore';
import JobList from '../components/jobs/JobList';
import { Search, MapPin, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

/**
 * JobSearchPage page component.
 */
export default function JobSearchPage() {
  const { jobs, setJobs, isLoading, setLoading, searchQuery, setSearchQuery } = useJobStore();
  const { openaiKey, googleKey, googleCx, adzunaAppId, adzunaApiKey, jsearchApiKey } = useSettingsStore();

  const [keywords, setKeywords] = useState(searchQuery.keywords || '');
  const [location, setLocation] = useState(searchQuery.location || '');

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!keywords.trim()) {
      toast.error('Search keywords are required.');
      return;
    }

    setLoading(true);
    setSearchQuery({ keywords, location });

    const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001';

    try {
      const response = await fetch(
        `${API_BASE}/api/jobs/search?keywords=${encodeURIComponent(keywords)}&location=${encodeURIComponent(location)}`,
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            'x-openai-key': openaiKey || '',
            'x-google-key': googleKey || '',
            'x-google-cx': googleCx || '',
            'x-adzuna-id': adzunaAppId || '',
            'x-adzuna-key': adzunaApiKey || '',
            'x-jsearch-key': jsearchApiKey || ''
          }
        }
      );

      if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        throw new Error(err.error?.message || 'Failed to search jobs');
      }

      const result = await response.json();
      setJobs(result.jobs || []);
      toast.success(`Found ${result.jobs?.length || 0} listings!`);
    } catch (err) {
      console.error(err);
      toast.error(err.message || 'Error occurred during job search');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 text-textPrimary">
      {/* Title */}
      <div>
        <h1 className="text-3xl font-extrabold text-textPrimary tracking-tight flex items-center gap-2 font-heading">
          <Search size={28} className="text-accentPrimary" />
          Job Discovery Hub
        </h1>
        <p className="text-sm text-textSecondary mt-1">
          Find matching openings across Indeed, Naukri, and career sites, automatically ranked by AI relevance.
        </p>
      </div>

      {/* Search Bar Form */}
      <form onSubmit={handleSearch} className="bg-bgCard border border-borderMain rounded-2xl p-4 shadow-md flex flex-col md:flex-row gap-3">
        <div className="flex-1 flex items-center gap-2.5 bg-bgMain border border-borderMain/50 rounded-xl px-3 py-1">
          <Search size={18} className="text-accentPrimary shrink-0" />
          <input
            type="text"
            placeholder="Skills, titles, keywords (e.g. React Developer)"
            value={keywords}
            onChange={(e) => setKeywords(e.target.value)}
            className="w-full bg-transparent border-none text-sm py-2 text-textPrimary placeholder:text-textSecondary/50 focus:outline-none"
          />
        </div>

        <div className="md:w-64 flex items-center gap-2.5 bg-bgMain border border-borderMain/50 rounded-xl px-3 py-1">
          <MapPin size={18} className="text-accentPrimary shrink-0" />
          <input
            type="text"
            placeholder="City or remote (e.g. Bangalore)"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className="w-full bg-transparent border-none text-sm py-2 text-textPrimary placeholder:text-textSecondary/50 focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="bg-accentPrimary hover:bg-accentHover disabled:opacity-50 text-white text-sm font-semibold py-2.5 px-6 rounded-xl transition flex items-center justify-center gap-1.5 shrink-0 shadow-lg shadow-accentPrimary/10"
        >
          {isLoading ? (
            <>
              <Loader2 size={16} className="animate-spin" />
              Searching...
            </>
          ) : (
            <>
              <Search size={16} />
              Find Jobs
            </>
          )}
        </button>
      </form>

      {/* Results Section */}
      <div className="border-t border-borderMain/50 pt-6">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3">
            <Loader2 size={36} className="text-accentPrimary animate-spin" />
            <p className="text-sm text-textSecondary font-semibold">Aggregating and ranking opportunities from Indeed, Naukri, and Google...</p>
          </div>
        ) : (
          <JobList jobs={jobs} />
        )}
      </div>
    </div>
  );
}
