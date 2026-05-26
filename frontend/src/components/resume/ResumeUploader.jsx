import React from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, FileText } from 'lucide-react';
import { useResumeStore } from '../../store/resumeStore';
import { useChatStore } from '../../store/chatStore';
import { useSettingsStore } from '../../store/settingsStore';
import toast from 'react-hot-toast';

/**
 * ResumeUploader component for the ResumePage.
 */
export default function ResumeUploader() {
  const { setParsedResume, setRawText, setIsUploading, isUploading } = useResumeStore();
  const { sendMessage } = useChatStore();
  const { openaiKey } = useSettingsStore();

  const onDrop = async (acceptedFiles) => {
    if (acceptedFiles.length === 0) return;
    const file = acceptedFiles[0];
    
    const ext = file.name.split('.').pop().toLowerCase();
    if (ext !== 'pdf' && ext !== 'docx') {
      toast.error('Only PDF and DOCX files are allowed!');
      return;
    }

    if (!openaiKey) {
      toast.error('Please configure your OpenAI API Key first!');
      return;
    }

    setIsUploading(true);
    const formData = new FormData();
    formData.append('resume', file);

    const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001';
    const loadingToastId = toast.loading('Uploading and parsing resume...');

    try {
      const response = await fetch(`${API_BASE}/api/resume/upload`, {
        method: 'POST',
        headers: {
          'x-openai-key': openaiKey
        },
        body: formData
      });

      if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        throw new Error(err.error?.message || 'Resume parsing failed');
      }

      const result = await response.json();
      setParsedResume(result.parsed);
      setRawText(result.rawText);
      toast.success('Resume parsed successfully!', { id: loadingToastId });
      sendMessage(`Analyze my resume: ${result.parsed.name || 'uploaded resume'}`);
    } catch (e) {
      console.error(e);
      toast.error(`Error: ${e.message}`, { id: loadingToastId });
    } finally {
      setIsUploading(false);
    }
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx']
    }
  });

  return (
    <div
      {...getRootProps()}
      className={`border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition flex flex-col items-center justify-center min-h-[300px] ${
        isDragActive
          ? 'border-accentPrimary bg-accentPrimary/5 shadow-inner'
          : 'border-borderMain bg-bgCard hover:border-accentPrimary/50'
      }`}
    >
      <input {...getInputProps()} />
      <div className="p-4 bg-accentPrimary/10 border border-accentPrimary/20 rounded-full text-accentPrimary mb-4">
        {isUploading ? (
          <div className="w-8 h-8 border-4 border-accentPrimary/30 border-t-accentPrimary rounded-full animate-spin" />
        ) : (
          <Upload size={32} />
        )}
      </div>
      <h3 className="text-lg font-bold text-textPrimary mb-1">
        {isUploading ? 'Parsing Resume...' : 'Upload your resume'}
      </h3>
      <p className="text-sm text-textSecondary max-w-sm mb-4 font-medium">
        Drag and drop your PDF or DOCX file here, or click to browse. Max size 5MB.
      </p>
      
      <div className="flex items-center gap-1.5 text-xs text-textSecondary bg-bgMain px-3 py-1.5 rounded-lg border border-borderMain/50">
        <FileText size={14} className="text-accentPrimary" />
        <span>Supports PDF & DOCX formats</span>
      </div>
    </div>
  );
}
