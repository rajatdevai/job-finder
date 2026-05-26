import React, { useState, useEffect } from 'react';
import { Send, Copy, Edit3, FileCheck } from 'lucide-react';
import { useSettingsStore } from '../../store/settingsStore';
import { useResumeStore } from '../../store/resumeStore';
import toast from 'react-hot-toast';

/**
 * EmailPreview component displaying draft emails with editing and sending logic.
 * @param {object} props
 * @param {object} props.draft
 * @param {string} [props.draft.subject]
 * @param {string} [props.draft.body]
 * @param {string} [props.draft.recipient]
 * @param {string} [props.draft.recipientName]
 */
export default function EmailPreview({ draft = {} }) {
  const [subject, setSubject] = useState(draft.subject || '');
  const [body, setBody] = useState(draft.body || '');
  const [recipient, setRecipient] = useState(draft.recipient || '');
  const [attachResume, setAttachResume] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  const { gmailUser, gmailAppPassword } = useSettingsStore();
  const { parsedResume } = useResumeStore();

  useEffect(() => {
    setSubject(draft.subject || '');
    setBody(draft.body || '');
    setRecipient(draft.recipient || '');
  }, [draft]);

  const handleCopy = () => {
    navigator.clipboard.writeText(`Subject: ${subject}\n\n${body}`);
    toast.success('Email subject and body copied!');
  };

  const handleSend = async () => {
    if (!gmailUser || !gmailAppPassword) {
      toast.error('Configure your Gmail User and App Password in Settings/Sidebar first.');
      return;
    }
    if (!recipient) {
      toast.error('Recipient email address is required.');
      return;
    }
    
    setIsSending(true);
    const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001';

    try {
      const response = await fetch(`${API_BASE}/api/email/bulk-send`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          recipients: [{ email: recipient, name: draft.recipientName || '' }],
          template: { subject, body },
          attachResume,
          senderName: parsedResume?.name || 'Applicant',
          gmailUser,
          gmailAppPassword
        })
      });

      const result = await response.json();
      if (response.ok && result.success && result.results?.[0]?.success) {
        toast.success('Email sent successfully via Gmail!');
      } else {
        throw new Error(result.results?.[0]?.error || result.error || 'Failed to send email');
      }
    } catch (err) {
      console.error(err);
      toast.error(`Send failed: ${err.message}`);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="bg-bgCard border border-borderMain rounded-xl p-5 mt-2 w-full max-w-3xl space-y-4 text-textPrimary">
      <div className="flex justify-between items-center border-b border-borderMain/50 pb-3">
        <h4 className="text-xs font-bold uppercase tracking-wider text-accentPrimary flex items-center gap-1.5">
          <Edit3 size={14} />
          Email Outreach Draft
        </h4>
        <button
          onClick={() => setIsEditing(!isEditing)}
          className="text-xs text-accentPrimary hover:underline font-semibold"
        >
          {isEditing ? 'Done Editing' : 'Edit Email'}
        </button>
      </div>

      <div className="space-y-3 text-xs">
        <div>
          <label className="block text-textSecondary uppercase tracking-wider font-bold text-[10px] mb-1">
            Recipient Email (To):
          </label>
          <input
            type="text"
            value={recipient}
            onChange={(e) => setRecipient(e.target.value)}
            disabled={!isEditing}
            placeholder="recruiter@company.com"
            className="w-full bg-bgMain border border-borderMain/50 rounded-lg p-2 text-textPrimary focus:outline-none focus:border-accentPrimary"
          />
        </div>

        <div>
          <label className="block text-textSecondary uppercase tracking-wider font-bold text-[10px] mb-1">
            Subject:
          </label>
          <input
            type="text"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            disabled={!isEditing}
            className="w-full bg-bgMain border border-borderMain/50 rounded-lg p-2 font-semibold text-textPrimary focus:outline-none focus:border-accentPrimary"
          />
        </div>

        <div>
          <label className="block text-textSecondary uppercase tracking-wider font-bold text-[10px] mb-1">
            Message Body:
          </label>
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            disabled={!isEditing}
            rows={8}
            className="w-full bg-bgMain border border-borderMain/50 rounded-lg p-3 font-mono text-textPrimary focus:outline-none focus:border-accentPrimary resize-y leading-relaxed"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between border-t border-borderMain/30 pt-3 mt-1 gap-3">
          <label className="flex items-center gap-2 text-textSecondary cursor-pointer hover:text-textPrimary">
            <input
              type="checkbox"
              checked={attachResume}
              onChange={(e) => setAttachResume(e.target.checked)}
              className="rounded border-borderMain text-accentPrimary focus:ring-accentPrimary bg-bgMain w-4 h-4 cursor-pointer"
            />
            <span className="flex items-center gap-1 font-medium">
              <FileCheck size={14} className="text-accentPrimary" />
              Attach parsed resume
            </span>
          </label>

          <div className="flex gap-2">
            <button
              onClick={handleCopy}
              className="border border-borderMain hover:bg-bgMain text-textSecondary hover:text-textPrimary px-3 py-2 rounded-lg flex items-center gap-1 transition"
            >
              <Copy size={13} />
              Copy
            </button>
            <button
              onClick={handleSend}
              disabled={isSending}
              className="bg-accentPrimary hover:bg-accentHover text-white px-4 py-2 rounded-lg flex items-center gap-1.5 transition font-semibold disabled:opacity-50"
            >
              {isSending ? (
                <>
                  <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Sending...
                </>
              ) : (
                <>
                  <Send size={13} />
                  Send via Gmail
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
