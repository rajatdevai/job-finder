import React from 'react';
import { useResumeStore } from '../store/resumeStore';
import ResumeViewer from '../components/resume/ResumeViewer';
import ResumeUploader from '../components/resume/ResumeUploader';
import { FileText } from 'lucide-react';

/**
 * ResumePage containing the ResumeViewer or ResumeUploader depending on parse state.
 */
export default function ResumePage() {
  const { parsedResume } = useResumeStore();

  return (
    <div className="space-y-6 text-textPrimary">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-extrabold text-textPrimary tracking-tight flex items-center gap-2">
            <FileText size={28} className="text-accentPrimary" />
            Resume Hub
          </h1>
          <p className="text-sm text-textSecondary mt-1">
            Verify parsed fields, manage your tech stack, or drag and drop a new resume file.
          </p>
        </div>
      </div>

      <div className="border-t border-borderMain/50 pt-6">
        {parsedResume ? <ResumeViewer /> : <ResumeUploader />}
      </div>
    </div>
  );
}
