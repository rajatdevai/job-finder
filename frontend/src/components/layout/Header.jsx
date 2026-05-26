import React from 'react';
import { useSettingsStore } from '../../store/settingsStore';
import { useResumeStore } from '../../store/resumeStore';
import { useChatStore } from '../../store/chatStore';
import { ShieldAlert, ShieldCheck, FileCheck, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';

/**
 * Header status bar component.
 */
export default function Header() {
  const { openaiKey, setKeyModalOpen } = useSettingsStore();
  const { parsedResume } = useResumeStore();
  const { clearMessages } = useChatStore();

  const handleClearChat = () => {
    if (confirm('Are you sure you want to clear the conversation log?')) {
      clearMessages();
      toast.success('Chat history cleared.');
    }
  };

  return (
    <header className="h-16 border-b border-borderMain bg-bgSidebar px-6 flex justify-between items-center select-none text-xs text-textSecondary font-medium shrink-0">
      <div>
        {/* Left spacing / placeholder title */}
      </div>

      <div className="flex items-center gap-4">
        {/* OpenAI Key Status badge */}
        <button
          onClick={() => setKeyModalOpen(true)}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border transition font-semibold ${
            openaiKey
              ? 'bg-success/10 border-success/20 text-success hover:bg-success/15'
              : 'bg-error/10 border-error/20 text-error hover:bg-error/15'
          }`}
        >
          {openaiKey ? <ShieldCheck size={14} /> : <ShieldAlert size={14} />}
          <span>OpenAI: {openaiKey ? 'Connected' : 'Configure Key'}</span>
        </button>

        {/* Resume status badge */}
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border bg-bgMain border-borderMain">
          <FileCheck size={14} className={parsedResume ? 'text-accentPrimary' : 'text-textSecondary'} />
          <span className="font-semibold">Resume: {parsedResume ? parsedResume.name : 'No file'}</span>
        </div>

        {/* Clear chat history */}
        <button
          onClick={handleClearChat}
          className="p-2 hover:bg-bgCard hover:text-error text-textSecondary rounded-lg transition"
          title="Clear Conversation Logs"
        >
          <Trash2 size={16} />
        </button>
      </div>
    </header>
  );
}
