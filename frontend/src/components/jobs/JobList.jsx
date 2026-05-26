import React from 'react';
import JobCard from './JobCard';

/**
 * JobList component rendering a responsive grid of job listings.
 * @param {object} props
 * @param {Array} props.jobs
 * @param {boolean} [props.inline]
 */
export default function JobList({ jobs = [], inline = false }) {
  if (!jobs || jobs.length === 0) {
    return (
      <div className="text-center py-8 text-textSecondary border border-dashed border-borderMain rounded-xl bg-bgCard/30 mt-2 w-full">
        No jobs found. Try adjusting your search query.
      </div>
    );
  }

  return (
    <div className={`grid grid-cols-1 ${inline ? 'md:grid-cols-2' : 'sm:grid-cols-2 lg:grid-cols-3'} gap-4 mt-3 w-full`}>
      {jobs.map((job, idx) => (
        <JobCard key={job.id || job.apply_url || idx} job={job} />
      ))}
    </div>
  );
}
