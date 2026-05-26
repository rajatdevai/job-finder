import React, { useState } from 'react';
import { Mail, Copy, FileText } from 'lucide-react';
import { useChatStore } from '../../store/chatStore';
import toast from 'react-hot-toast';

/**
 * HrEmailSelector component displaying recruiter contacts.
 * @param {object} props
 * @param {Array} props.emails
 * @param {string} props.company
 */
export default function HrEmailSelector({ emails = [], company = '' }) {
  const [selectedEmails, setSelectedEmails] = useState(
    emails.map(e => e.email)
  );
  const { sendMessage } = useChatStore();

  const toggleSelect = (email) => {
    setSelectedEmails(prev =>
      prev.includes(email)
        ? prev.filter(e => e !== email)
        : [...prev, email]
    );
  };

  const handleCopy = () => {
    if (selectedEmails.length === 0) {
      toast.error('Select at least one email to copy.');
      return;
    }
    navigator.clipboard.writeText(selectedEmails.join(', '));
    toast.success('Emails copied to clipboard!');
  };

  const handleDraft = () => {
    if (selectedEmails.length === 0) {
      toast.error('Select at least one recipient.');
      return;
    }
    const recipients = emails.filter(e => selectedEmails.includes(e.email));
    const recipientNames = recipients.map(r => r.name || r.email).join(', ');
    toast.success('Initiating email draft in chat...');
    sendMessage(`Draft a cold email to ${recipientNames} at ${company || 'this company'}`);
  };

  if (!emails || emails.length === 0) {
    return (
      <div className="text-xs text-textSecondary bg-bgMain/30 border border-borderMain rounded-lg p-4 mt-2 w-full">
        No HR emails found for this company. You can try guessing common patterns or search manually on LinkedIn.
      </div>
    );
  }

  return (
    <div className="bg-bgCard border border-borderMain rounded-xl p-4 mt-2 w-full max-w-2xl">
      <div className="flex justify-between items-center mb-3">
        <h4 className="text-xs font-bold uppercase tracking-wider text-accentPrimary flex items-center gap-1.5">
          <Mail size={14} />
          HR Contacts for {company || 'Target Company'}
        </h4>
        <span className="text-[10px] bg-accentPrimary/10 border border-accentPrimary/20 text-accentPrimary px-2 py-0.5 rounded-full font-semibold">
          {emails.length} contacts found
        </span>
      </div>

      <div className="overflow-x-auto border border-borderMain/50 rounded-lg">
        <table className="min-w-full divide-y divide-borderMain text-xs text-left">
          <thead className="bg-bgMain">
            <tr className="text-textSecondary font-semibold">
              <th className="p-3 w-8"></th>
              <th className="p-3">Name</th>
              <th className="p-3">Title</th>
              <th className="p-3">Email</th>
              <th className="p-3">Confidence</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-borderMain/50">
            {emails.map((item, idx) => {
              const isChecked = selectedEmails.includes(item.email);
              return (
                <tr
                  key={idx}
                  className={`hover:bg-bgMain/20 transition cursor-pointer ${
                    isChecked ? 'bg-accentPrimary/5' : ''
                  }`}
                  onClick={() => toggleSelect(item.email)}
                >
                  <td className="p-3 text-center" onClick={(e) => e.stopPropagation()}>
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => toggleSelect(item.email)}
                      className="rounded border-borderMain text-accentPrimary focus:ring-accentPrimary bg-bgMain w-4 h-4 cursor-pointer"
                    />
                  </td>
                  <td className="p-3 font-medium text-textPrimary">{item.name || 'N/A'}</td>
                  <td className="p-3 text-textSecondary">{item.title || 'HR / Recruiter'}</td>
                  <td className="p-3 font-mono text-textPrimary">{item.email}</td>
                  <td className="p-3">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                        item.verification === 'verified' || item.confidence === 'Verified'
                          ? 'bg-success/15 border-success/30 text-success'
                          : item.verification === 'likely' || item.confidence === 'Likely'
                          ? 'bg-warning/15 border-warning/30 text-warning'
                          : 'bg-textSecondary/15 border-borderMain text-textSecondary'
                      }`}
                    >
                      {item.verification || item.confidence || 'Guessed'}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap gap-2 mt-3 justify-end text-xs">
        <button
          onClick={handleCopy}
          className="border border-borderMain hover:bg-bgMain text-textSecondary hover:text-textPrimary px-3 py-1.5 rounded-lg flex items-center gap-1 transition"
        >
          <Copy size={13} />
          Copy Selected
        </button>
        <button
          onClick={handleDraft}
          className="bg-accentPrimary hover:bg-accentHover text-white px-3 py-1.5 rounded-lg flex items-center gap-1 transition font-semibold"
        >
          <FileText size={13} />
          Draft Outreach
        </button>
      </div>
    </div>
  );
}
