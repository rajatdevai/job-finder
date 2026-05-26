import React, { useState, useRef, useEffect } from 'react';
import { Send, Paperclip, Sparkles, Search, Mail, Landmark } from 'lucide-react';
import { useDropzone } from 'react-dropzone';
import { useChatStore } from '../../store/chatStore';
import { useResumeStore } from '../../store/resumeStore';
import toast from 'react-hot-toast';

/**
 * ChatInput component containing message composer and dropzone file uploads.
 */
export default function ChatInput() {
  const [text, setText] = useState('');
  const textareaRef = useRef(null);
  
  const { sendMessage, isLoading, isStreaming } = useChatStore();
  const { setParsedResume, setRawText, setIsUploading, isUploading } = useResumeStore();

  const handleSend = () => {
    if (!text.trim() || isLoading || isStreaming) return;
    sendMessage(text);
    setText('');
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // Adjust textarea height dynamically
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 120)}px`;
    }
  }, [text]);

  const onDrop = async (acceptedFiles) => {
    if (acceptedFiles.length === 0) return;
    const file = acceptedFiles[0];
    
    // File validation
    const ext = file.name.split('.').pop().toLowerCase();
    if (ext !== 'pdf' && ext !== 'docx') {
      toast.error('Only PDF and DOCX files are allowed!');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error('File size exceeds 5MB limit!');
      return;
    }

    setIsUploading(true);
    const formData = new FormData();
    formData.append('resume', file);

    const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001';
    
    // Toast loading
    const loadingToastId = toast.loading('Uploading and parsing resume...');

    try {
      const response = await fetch(`${API_BASE}/api/resume/upload`, {
        method: 'POST',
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
      
      // Auto-send chat message to start the analysis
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
    noClick: true,
    accept: {
      'application/pdf': ['.pdf'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx']
    }
  });

  const handleQuickAction = (action) => {
    let msg = '';
    if (action === 'jobs') msg = 'Find React developer jobs in Bangalore';
    else if (action === 'hr') msg = 'Find HR email contacts at Swiggy';
    else if (action === 'salary') msg = 'Check salary for Product Manager in Mumbai';
    else if (action === 'resume') msg = 'Analyze my resume and suggest improvements';
    
    setText(msg);
    if (textareaRef.current) {
      textareaRef.current.focus();
    }
  };

  return (
    <div {...getRootProps()} className="relative w-full">
      <input {...getInputProps()} />

      {/* Drag and Drop Overlay */}
      {isDragActive && (
        <div className="absolute inset-x-0 bottom-full mb-2 bg-accentPrimary/95 border-2 border-dashed border-white text-white p-8 rounded-xl flex flex-col items-center justify-center gap-2 backdrop-blur-sm z-30 transition">
          <Paperclip size={24} className="animate-bounce" />
          <span className="text-sm font-semibold">Drop your resume here (PDF / DOCX)</span>
          <span className="text-xs opacity-85">Maximum size: 5MB</span>
        </div>
      )}

      {/* Quick Actions */}
      <div className="flex flex-wrap gap-2 mb-3 max-w-full overflow-x-auto pb-1 text-xs">
        <button
          onClick={() => handleQuickAction('jobs')}
          className="bg-bgCard hover:bg-bgMain border border-borderMain text-textSecondary hover:text-textPrimary px-3 py-1.5 rounded-full flex items-center gap-1.5 transition whitespace-nowrap"
        >
          <Search size={13} className="text-accentPrimary" />
          Find Jobs
        </button>
        <button
          onClick={() => handleQuickAction('resume')}
          className="bg-bgCard hover:bg-bgMain border border-borderMain text-textSecondary hover:text-textPrimary px-3 py-1.5 rounded-full flex items-center gap-1.5 transition whitespace-nowrap"
        >
          <Sparkles size={13} className="text-warning" />
          Analyze Resume
        </button>
        <button
          onClick={() => handleQuickAction('hr')}
          className="bg-bgCard hover:bg-bgMain border border-borderMain text-textSecondary hover:text-textPrimary px-3 py-1.5 rounded-full flex items-center gap-1.5 transition whitespace-nowrap"
        >
          <Mail size={13} className="text-indigo-400" />
          Find HR Emails
        </button>
        <button
          onClick={() => handleQuickAction('salary')}
          className="bg-bgCard hover:bg-bgMain border border-borderMain text-textSecondary hover:text-textPrimary px-3 py-1.5 rounded-full flex items-center gap-1.5 transition whitespace-nowrap"
        >
          <Landmark size={13} className="text-success" />
          Check Salary
        </button>
      </div>

      {/* Input Form */}
      <div className="flex items-end gap-2 bg-bgCard border border-borderMain rounded-xl p-2 relative shadow-lg focus-within:border-accentPrimary/70 transition">
        {/* Attachment button */}
        <label className="p-2.5 text-textSecondary hover:text-accentPrimary rounded-lg hover:bg-bgMain cursor-pointer transition flex items-center justify-center shrink-0">
          <input
            type="file"
            accept=".pdf,.docx"
            onChange={(e) => {
              if (e.target.files?.length) {
                onDrop(Array.from(e.target.files));
              }
            }}
            className="hidden"
          />
          {isUploading ? (
            <div className="w-5 h-5 border-2 border-accentPrimary/30 border-t-accentPrimary rounded-full animate-spin" />
          ) : (
            <Paperclip size={18} />
          )}
        </label>

        {/* Text Area */}
        <textarea
          ref={textareaRef}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask Job-Jarvis anything... (or drag & drop your resume)"
          rows={1}
          disabled={isLoading || isStreaming}
          className="w-full bg-transparent border-0 resize-none text-sm text-textPrimary placeholder:text-textSecondary/50 focus:outline-none max-h-32 py-2 pr-10"
        />

        {/* Send Button */}
        <button
          onClick={handleSend}
          disabled={!text.trim() || isLoading || isStreaming}
          className="p-2.5 bg-accentPrimary hover:bg-accentHover disabled:bg-borderMain disabled:opacity-40 text-white rounded-lg transition shrink-0 flex items-center justify-center shadow-md shadow-accentPrimary/10"
        >
          <Send size={16} />
        </button>
      </div>
    </div>
  );
}
