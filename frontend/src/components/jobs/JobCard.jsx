import React from 'react';
import { Briefcase, MapPin, DollarSign, Calendar, ArrowUpRight, Bookmark, Sparkles, Mail, Plus, Check } from 'lucide-react';
import { useJobStore } from '../../store/jobStore';
import { useChatStore } from '../../store/chatStore';
import toast from 'react-hot-toast';

/**
 * JobCard component displaying single job search result details.
 * @param {object} props
 * @param {object} props.job
 */
export default function JobCard({ job }) {
  const { saveJob, unsaveJob, savedJobs, addApplication } = useJobStore();
  const { sendMessage } = useChatStore();

  const isSaved = savedJobs.some((j) => j.id === job.id || j.apply_url === job.apply_url);

  const getScoreColor = (score) => {
    if (score >= 7) return 'bg-success/15 border-success/30 text-success';
    if (score >= 5) return 'bg-warning/15 border-warning/30 text-warning';
    return 'bg-error/15 border-error/30 text-error';
  };

  const handleSave = () => {
    if (isSaved) {
      unsaveJob(job.id);
      toast.success('Job removed from saved list');
    } else {
      saveJob(job);
      toast.success('Job saved & added to Wishlist tracker!');
    }
  };

  const handleAnalyzeGap = () => {
    toast.success('Analyzing skill gaps in chat...');
    sendMessage(`Analyze skill gaps for the role: ${job.title} at ${job.company}. Job description: ${job.description || job.description_snippet || ''}`);
  };

  const handleFindHr = () => {
    toast.success('Searching HR contacts in chat...');
    sendMessage(`Find HR emails for ${job.company}`);
  };

  const handleTrackDirect = () => {
    addApplication({
      company: job.company,
      title: job.title,
      location: job.location,
      salary: job.salary || 'Not disclosed',
      source: job.source || 'Indeed',
      apply_url: job.apply_url,
      status: 'Applied'
    });
    toast.success('Added application to "Applied" column in tracker');
  };

  return (
    <div className="bg-bgCard border border-borderMain rounded-xl p-5 hover:border-accentPrimary/50 hover:shadow-[0_0_15px_rgba(99,102,241,0.15)] transition duration-300 flex flex-col justify-between h-full group">
      <div>
        {/* Top Header */}
        <div className="flex justify-between items-start gap-2 mb-3">
          <div>
            <h3 className="font-bold text-textPrimary text-lg group-hover:text-accentPrimary transition line-clamp-1">
              <a href={job.apply_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 hover:underline">
                {job.title}
                <ArrowUpRight size={16} className="text-textSecondary group-hover:text-accentPrimary group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition" />
              </a>
            </h3>
            <p className="text-sm font-semibold text-textSecondary mt-0.5">{job.company}</p>
          </div>
          
          {job.relevance_score && (
            <span className={`text-xs font-bold border px-2.5 py-1 rounded-full shrink-0 flex items-center gap-1 ${getScoreColor(job.relevance_score)}`}>
              <Sparkles size={12} />
              {job.relevance_score}/10
            </span>
          )}
        </div>

        {/* Details Row */}
        <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs text-textSecondary mb-4 border-b border-borderMain/50 pb-3">
          <div className="flex items-center gap-1">
            <MapPin size={13} className="text-accentPrimary" />
            <span>{job.location || 'Remote / India'}</span>
          </div>
          <div className="flex items-center gap-1">
            <DollarSign size={13} className="text-success" />
            <span>{job.salary || 'Not disclosed'}</span>
          </div>
          {job.date_posted && (
            <div className="flex items-center gap-1">
              <Calendar size={13} className="text-warning" />
              <span>{job.date_posted}</span>
            </div>
          )}
        </div>

        {/* Snippet / Match Reason */}
        <div className="space-y-3 mb-5">
          {job.description_snippet && (
            <p className="text-xs text-textSecondary/80 line-clamp-2 leading-relaxed">
              {job.description_snippet}
            </p>
          )}
          {job.match_reason && (
            <div className="bg-bgMain/40 border border-borderMain/40 rounded-lg p-2.5 text-[11px] text-accentPrimary leading-relaxed">
              <span className="font-bold text-textPrimary uppercase mr-1">Match Analysis:</span>
              {job.match_reason}
            </div>
          )}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="grid grid-cols-2 gap-2 mt-auto pt-3 border-t border-borderMain/30">
        <a
          href={job.apply_url}
          target="_blank"
          rel="noopener noreferrer"
          className="col-span-2 bg-accentPrimary hover:bg-accentHover text-white text-xs font-semibold py-2 rounded-lg text-center transition flex items-center justify-center gap-1"
        >
          Apply Now
          <ArrowUpRight size={14} />
        </a>

        <button
          onClick={handleSave}
          className={`flex items-center justify-center gap-1 text-xs font-medium py-1.5 px-2.5 rounded-lg border transition ${
            isSaved
              ? 'bg-accentPrimary/10 border-accentPrimary/30 text-accentPrimary hover:bg-accentPrimary/20'
              : 'border-borderMain hover:bg-bgMain text-textSecondary hover:text-textPrimary'
          }`}
        >
          {isSaved ? <Check size={14} /> : <Bookmark size={14} />}
          {isSaved ? 'Saved' : 'Save Job'}
        </button>

        <button
          onClick={handleAnalyzeGap}
          className="border border-borderMain hover:bg-bgMain text-textSecondary hover:text-textPrimary flex items-center justify-center gap-1 text-xs font-medium py-1.5 px-2.5 rounded-lg transition"
        >
          <Sparkles size={14} className="text-warning" />
          Gap Analysis
        </button>

        <button
          onClick={handleFindHr}
          className="border border-borderMain hover:bg-bgMain text-textSecondary hover:text-textPrimary flex items-center justify-center gap-1 text-xs font-medium py-1.5 px-2.5 rounded-lg transition"
        >
          <Mail size={14} className="text-indigo-400" />
          Find HR Email
        </button>

        <button
          onClick={handleTrackDirect}
          className="border border-borderMain hover:bg-bgMain text-textSecondary hover:text-textPrimary flex items-center justify-center gap-1 text-xs font-medium py-1.5 px-2.5 rounded-lg transition"
        >
          <Plus size={14} className="text-success" />
          Track Applied
        </button>
      </div>
    </div>
  );
}
