import React, { useState } from 'react';
import { useSettingsStore } from '../store/settingsStore';
import { useResumeStore } from '../store/resumeStore';
import { useJobStore } from '../store/jobStore';
import { Mail, Send, Paperclip, X, FileText, CheckCircle2, AlertCircle, Loader2, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';

/**
 * MailingPage component for personal bulk cold outreach.
 */
export default function MailingPage() {
  const { gmailUser, gmailAppPassword, openaiKey } = useSettingsStore();
  const { parsedResume } = useResumeStore();
  const { addApplication } = useJobStore();

  // Persisted state using localStorage
  const [rawEmails, setRawEmailsState] = useState(() => localStorage.getItem('mailing_rawEmails') || '');
  const [subject, setSubjectState] = useState(() => localStorage.getItem('mailing_subject') || '');
  const [body, setBodyState] = useState(() => localStorage.getItem('mailing_body') || '');
  const [attachResume, setAttachResumeState] = useState(() => {
    const val = localStorage.getItem('mailing_attachResume');
    return val !== null ? val === 'true' : true;
  });
  const [extraFiles, setExtraFiles] = useState([]);
  const [personalize, setPersonalizeState] = useState(() => {
    const val = localStorage.getItem('mailing_personalize');
    return val !== null ? val === 'true' : true;
  });

  // AI Copilot state
  const [aiInput, setAiInputState] = useState(() => localStorage.getItem('mailing_aiInput') || '');
  const [isAiGenerating, setIsAiGenerating] = useState(false);

  // Setters that persist to localStorage
  const setRawEmails = (val) => {
    setRawEmailsState(val);
    localStorage.setItem('mailing_rawEmails', val);
  };
  const setSubject = (val) => {
    setSubjectState(val);
    localStorage.setItem('mailing_subject', val);
  };
  const setBody = (val) => {
    setBodyState(val);
    localStorage.setItem('mailing_body', val);
  };
  const setAttachResume = (val) => {
    setAttachResumeState(val);
    localStorage.setItem('mailing_attachResume', val);
  };
  const setPersonalize = (val) => {
    setPersonalizeState(val);
    localStorage.setItem('mailing_personalize', val);
  };
  const setAiInput = (val) => {
    setAiInputState(val);
    localStorage.setItem('mailing_aiInput', val);
  };

  const handleGenerateWithAi = async () => {
    if (!aiInput.trim()) return;
    if (!parsedResume) {
      toast.error('Resume is required to align email context.');
      return;
    }

    setIsAiGenerating(true);
    const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001';

    try {
      const response = await fetch(`${API_BASE}/api/email/generate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-openai-key': openaiKey || ''
        },
        body: JSON.stringify({
          resumeContext: parsedResume,
          inputText: aiInput
        })
      });

      const result = await response.json();
      if (response.ok && result.success) {
        setSubject(result.subject || '');
        setBody(result.body || '');
        toast.success('AI Email generated and loaded below!');
        setAiInput('');
      } else {
        throw new Error(result.error?.message || 'Failed to generate email');
      }
    } catch (err) {
      console.error(err);
      toast.error(`AI Generation failed: ${err.message}`);
    } finally {
      setIsAiGenerating(false);
    }
  };

  // Campaign progress states
  const [isSending, setIsSending] = useState(false);
  const [sendingLogs, setSendingLogs] = useState([]);

  // Base Templates Library
  const templates = [
    {
      name: 'Cold Outreach (General)',
      subject: `React / Full Stack Dev with ${parsedResume?.total_experience_years || 3}yr experience — [Name]`,
      body: `Dear [HR Name],\n\nI hope you are doing well.\n\nI am writing to express my interest in Software Engineering opportunities at [Company]. I have over ${parsedResume?.total_experience_years || 3} years of experience building scalable applications, with a strong background in tech stacks like React, Node.js, and modern Javascript.\n\nI have attached my resume for your review. Would you be open to a quick 10-minute chat next week to see if my background matches any upcoming openings?\n\nBest regards,\n[Name]\nPhone: [Phone]\nEmail: [Email]\nLinkedIn: [LinkedIn]`
    },
    {
      name: 'Referral Request',
      subject: 'Referral inquiry: React Developer role at [Company]',
      body: `Dear [HR Name],\n\nI hope you're having a great week.\n\nI noticed an open React Developer position at [Company] and wanted to reach out. I have been following [Company]'s progress and would love to bring my experience in building secure transaction interfaces to your team.\n\nI would be extremely grateful if you could refer me for this opening. My resume is attached for reference.\n\nThank you for your time!\n\nBest regards,\n[Name]\nPhone: [Phone]\nEmail: [Email]`
    },
    {
      name: 'Job Posting Response',
      subject: 'Application: Software Engineer — [Name]',
      body: `Dear hiring team,\n\nI am writing to formally apply for the Software Engineer position listed on your careers portal.\n\nWith extensive experience in Javascript, React, and state management frameworks, I am confident I can contribute to your active projects from day one. I have attached my resume and cover letter.\n\nI look forward to the possibility of discussing how my skills align with your requirements.\n\nSincerely,\n[Name]`
    },
    {
      name: 'Speculative Application',
      subject: 'Speculative application: Full Stack Engineer — [Name]',
      body: `Dear Talent Team,\n\nI have been a long-time admirer of [Company]'s engineering culture and wanted to submit a speculative application for any upcoming Full Stack engineering roles.\n\nMy background is in React and Node.js. If you have any relevant openings in the near future, I would love to be considered.\n\nThank you for keeping my resume on file!\n\nBest regards,\n[Name]`
    },
    {
      name: 'Follow-up (After 5-7 days)',
      subject: 'Following up: Application for Software Engineer role — [Name]',
      body: `Dear [HR Name],\n\nI hope you are having a productive week.\n\nI am writing to follow up on my application for the Software Engineer role sent last week. I wanted to reiterate my enthusiasm for the position and see if there are any updates regarding the next steps in the hiring process.\n\nThank you for your continued consideration!\n\nBest regards,\n[Name]`
    }
  ];

  const applyTemplate = (tpl) => {
    let sub = tpl.subject.replace('[Name]', parsedResume?.name || 'Applicant');
    let bdy = tpl.body
      .replace('[Name]', parsedResume?.name || 'Applicant')
      .replace('[Email]', parsedResume?.email || gmailUser || '')
      .replace('[Phone]', parsedResume?.phone || '')
      .replace('[LinkedIn]', parsedResume?.location || '');

    setSubject(sub);
    setBody(bdy);
    toast.success('Template applied!');
  };

  const handleFileChange = (e) => {
    if (e.target.files) {
      const filesArray = Array.from(e.target.files);
      setExtraFiles(prev => [...prev, ...filesArray]);
    }
  };

  const removeFile = (idx) => {
    setExtraFiles(prev => prev.filter((_, i) => i !== idx));
  };

  const handleSendCampaign = async (e) => {
    e.preventDefault();
    if (!gmailUser || !gmailAppPassword) {
      toast.error('Please configure your Gmail User and App Password in Settings/Sidebar first.');
      return;
    }

    // Parse email list
    const emailsList = rawEmails
      .split(/[\n,;]+/)
      .map(item => item.trim())
      .filter(item => item && item.includes('@'));

    if (emailsList.length === 0) {
      toast.error('Please enter at least one valid recipient email.');
      return;
    }

    if (!subject.trim() || !body.trim()) {
      toast.error('Subject and Body are required.');
      return;
    }

    setIsSending(true);
    // Initialize logs
    setSendingLogs(emailsList.map(email => ({ email, status: 'pending', error: '' })));

    // Create Multipart FormData
    const formData = new FormData();
    const recipientsArray = emailsList.map(email => ({
      email,
      name: email.split('@')[0], // fallback name
      company: email.split('@')[1]?.split('.')[0] || 'Target Company'
    }));

    formData.append('recipients', JSON.stringify(recipientsArray));
    formData.append('template', JSON.stringify({ subject, body }));
    formData.append('attachResume', attachResume);
    formData.append('senderName', parsedResume?.name || 'Applicant');
    formData.append('gmailUser', gmailUser);
    formData.append('gmailAppPassword', gmailAppPassword);
    formData.append('company', 'Target Company');

    // Attach extra uploaded files
    extraFiles.forEach(file => {
      formData.append('attachments', file);
    });

    const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001';

    try {
      const response = await fetch(`${API_BASE}/api/email/bulk-send`, {
        method: 'POST',
        headers: {
          'x-openai-key': openaiKey || ''
        },
        body: formData
      });

      const result = await response.json();

      if (response.ok && result.success) {
        // Map individual status results back to log view
        const finalLogs = result.results || [];
        setSendingLogs(finalLogs.map(res => ({
          email: res.email,
          status: res.success ? 'sent' : 'failed',
          error: res.error || ''
        })));

        // Auto-add successful sends to the applied column of the Kanban tracker
        finalLogs.forEach(res => {
          if (res.success) {
            addApplication({
              company: res.email.split('@')[1]?.split('.')[0].toUpperCase() || 'Gmail Target',
              title: subject.replace('Application for ', '').replace(' role', ''),
              hrEmail: res.email,
              source: 'Gmail Campaign',
              status: 'Applied'
            });
          }
        });

        toast.success('Outreach campaign processed!');
      } else {
        throw new Error(result.error?.message || 'Failed to send campaign');
      }
    } catch (err) {
      console.error(err);
      toast.error(`Campaign failed: ${err.message}`);
      setSendingLogs(prev => prev.map(log => ({ ...log, status: 'failed', error: err.message })));
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="space-y-6 text-textPrimary max-w-6xl mx-auto">
      {/* Title */}
      <div>
        <h1 className="text-3xl font-extrabold text-textPrimary tracking-tight flex items-center gap-2 font-heading">
          <Mail size={28} className="text-accentPrimary" />
          Mailing Hub
        </h1>
        <p className="text-sm text-textSecondary mt-1">
          Compose cold emails, apply base templates, attach files, and send personalized bulk outreach via Gmail.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Form Details (8cols) */}
        <div className="lg:col-span-8 space-y-6">
          {/* AI Outreach Copilot Card */}
          <div className="bg-bgCard border border-borderMain rounded-xl p-5 shadow-md space-y-4 relative overflow-hidden">
            {/* Ambient Background Glow */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-accentPrimary/5 rounded-full blur-3xl pointer-events-none" />

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-3 border-b border-borderMain/50 relative z-10">
              <div className="flex items-center gap-2">
                <Sparkles className="text-accentPrimary animate-pulse" size={20} />
                <div>
                  <h3 className="font-extrabold text-sm uppercase tracking-wider text-textPrimary">AI Outreach Copilot</h3>
                  <p className="text-[11px] text-textSecondary">Structure raw JDs or draft notes into polished campaigns</p>
                </div>
              </div>

              {/* Supporting Document Status */}
              <div>
                {parsedResume ? (
                  <span className="inline-flex items-center gap-1 bg-success/10 border border-success/30 text-success text-[11px] font-semibold px-2.5 py-1 rounded-full">
                    <CheckCircle2 size={12} />
                    Resume Attached: {parsedResume.name || 'Active Profile'}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 bg-error/10 border border-error/30 text-error text-[11px] font-semibold px-2.5 py-1 rounded-full">
                    <AlertCircle size={12} />
                    Resume Required
                  </span>
                )}
              </div>
            </div>

            {/* Warning Banner if Resume Missing */}
            {!parsedResume && (
              <div className="bg-error/5 border border-error/20 rounded-xl p-4 flex gap-3 text-xs text-textSecondary relative z-10">
                <AlertCircle className="text-error shrink-0 mt-0.5" size={16} />
                <div className="space-y-1">
                  <p className="font-bold text-textPrimary">Supporting Document (Resume) Required</p>
                  <p className="text-[11px] leading-relaxed">
                    To enable the AI Copilot, a supporting document (such as your resume) must be attached so the AI can craft tailored achievements and personalize the outreach for the JD. Please upload your resume in the Resume Hub first.
                  </p>
                </div>
              </div>
            )}

            {/* AI Text Input */}
            <div className="space-y-1.5 text-xs text-textSecondary relative z-10">
              <label className="font-bold uppercase text-[10px] text-textPrimary">
                Raw Input (Job Description, Rough Draft, or Unstructured Notes)
              </label>
              <textarea
                placeholder={
                  parsedResume
                    ? "Paste the Job Description (JD), rough email body, or target company notes here to structure with AI..."
                    : "Please upload your resume first to activate the AI writer..."
                }
                value={aiInput}
                onChange={(e) => setAiInput(e.target.value)}
                disabled={!parsedResume || isAiGenerating}
                rows={4}
                className="w-full bg-bgMain border border-borderMain/50 rounded-lg p-3 text-textPrimary placeholder:text-textSecondary/40 focus:outline-none focus:border-accentPrimary resize-y font-mono leading-relaxed disabled:opacity-60"
              />
            </div>

            {/* Action Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-1 relative z-10">
              <span className="text-[10px] text-textSecondary italic">
                * Generates and automatically populates the Subject and Message Body fields below.
              </span>
              <button
                type="button"
                onClick={handleGenerateWithAi}
                disabled={!parsedResume || !aiInput.trim() || isAiGenerating}
                className="bg-accentPrimary hover:bg-accentHover disabled:opacity-50 text-white text-xs font-semibold py-2 px-4 rounded-lg transition flex items-center gap-1.5 self-end shadow-md hover:shadow-accentPrimary/10"
              >
                {isAiGenerating ? (
                  <>
                    <Loader2 size={13} className="animate-spin" />
                    Structuring with AI...
                  </>
                ) : (
                  <>
                    <Sparkles size={13} />
                    Structure Outreach
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Main Campaign Composer Form */}
          <form onSubmit={handleSendCampaign} className="space-y-5 bg-bgCard border border-borderMain rounded-xl p-5 shadow-md">
            {/* Recipients text area */}
            <div className="space-y-1.5 text-xs text-textSecondary">
              <label className="font-bold uppercase text-[10px] text-textPrimary flex justify-between">
                <span>Recipients List (Enter HR Emails)</span>
                <span className="text-[9px] text-textSecondary/80">Separate with commas or newlines</span>
              </label>
              <textarea
                placeholder="e.g. hr@google.com, talent@apple.com, careers@amazon.com"
                value={rawEmails}
                onChange={(e) => setRawEmails(e.target.value)}
                disabled={isSending}
                rows={3}
                className="w-full bg-bgMain border border-borderMain/50 rounded-lg p-2.5 text-textPrimary placeholder:text-textSecondary/40 focus:outline-none focus:border-accentPrimary resize-y font-mono leading-normal"
              />
            </div>

            {/* Quick template pickers */}
            <div className="space-y-1.5 text-xs">
              <label className="font-bold uppercase text-[10px] text-textPrimary block">Quick Template Selector</label>
              <div className="flex flex-wrap gap-2">
                {templates.map((tpl, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => applyTemplate(tpl)}
                    className="bg-bgMain border border-borderMain hover:border-accentPrimary hover:bg-bgCard text-[11px] font-semibold text-textSecondary hover:text-textPrimary px-3 py-1.5 rounded-lg transition"
                  >
                    {tpl.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Mail Fields */}
            <div className="space-y-3.5">
              <div className="space-y-1.5 text-xs text-textSecondary">
                <label className="font-bold uppercase text-[10px] text-textPrimary">Subject Line</label>
                <input
                  type="text"
                  placeholder="e.g. React Developer with 3yr experience — Rajat Singh"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  disabled={isSending}
                  className="w-full bg-bgMain border border-borderMain/50 rounded-lg p-2.5 text-textPrimary focus:outline-none focus:border-accentPrimary font-semibold"
                />
              </div>

              <div className="space-y-1.5 text-xs text-textSecondary">
                <label className="font-bold uppercase text-[10px] text-textPrimary">Outreach Message Body</label>
                <textarea
                  placeholder="Write your email body here or pick a template..."
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  disabled={isSending}
                  rows={9}
                  className="w-full bg-bgMain border border-borderMain/50 rounded-lg p-3 text-textPrimary focus:outline-none focus:border-accentPrimary resize-y font-mono leading-relaxed"
                />
              </div>
            </div>

            {/* Attachments & Files */}
            <div className="space-y-3.5 border-t border-borderMain/30 pt-4">
              <h4 className="text-[10px] uppercase font-bold tracking-wider text-textSecondary block">Attachments</h4>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Resume attachment toggle */}
                <label className="flex items-center gap-2.5 bg-bgMain/60 border border-borderMain/50 rounded-xl p-3 text-xs text-textSecondary cursor-pointer hover:text-textPrimary hover:bg-bgMain">
                  <input
                    type="checkbox"
                    checked={attachResume}
                    onChange={(e) => setAttachResume(e.target.checked)}
                    disabled={isSending}
                    className="rounded border-borderMain text-accentPrimary focus:ring-accentPrimary bg-bgMain w-4 h-4 cursor-pointer"
                  />
                  <span className="flex items-center gap-1.5 font-semibold">
                    <FileText size={15} className="text-accentPrimary shrink-0" />
                    Attach active Resume ({parsedResume ? 'Resume.pdf' : 'Missing file'})
                  </span>
                </label>

                {/* Extra Files Selector */}
                <label className="flex items-center gap-2.5 bg-bgMain/60 border border-borderMain/50 border-dashed rounded-xl p-3 text-xs text-textSecondary cursor-pointer hover:text-textPrimary hover:bg-bgMain text-center justify-center">
                  <input
                    type="file"
                    multiple
                    onChange={handleFileChange}
                    disabled={isSending}
                    className="hidden"
                  />
                  <Paperclip size={15} className="text-indigo-400 shrink-0" />
                  <span className="font-semibold">Add other documents / portfolio</span>
                </label>
              </div>

              {/* Render selected extra files list */}
              {extraFiles.length > 0 && (
                <div className="flex flex-wrap gap-2 text-[11px] pt-1">
                  {extraFiles.map((file, idx) => (
                    <span
                      key={idx}
                      className="bg-bgMain border border-borderMain text-textSecondary px-2.5 py-1 rounded-lg flex items-center gap-1.5"
                    >
                      <Paperclip size={11} className="text-indigo-400" />
                      <span className="max-w-[120px] truncate">{file.name}</span>
                      <button
                        type="button"
                        onClick={() => removeFile(idx)}
                        disabled={isSending}
                        className="hover:text-error"
                      >
                        <X size={11} />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Action Trigger */}
            <div className="flex justify-end pt-3 border-t border-borderMain/30">
              <button
                type="submit"
                disabled={isSending}
                className="bg-accentPrimary hover:bg-accentHover disabled:opacity-50 text-white text-sm font-semibold py-2.5 px-6 rounded-xl transition flex items-center gap-2 shadow-lg shadow-accentPrimary/10"
              >
                {isSending ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    Sending Campaign...
                  </>
                ) : (
                  <>
                    <Send size={16} />
                    Send Campaign via Gmail
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Right Column: Campaign sending logs (4cols) */}
        <div className="lg:col-span-4 bg-bgCard border border-borderMain rounded-xl p-5 shadow-md flex flex-col h-full min-h-[400px]">
          <h3 className="text-xs uppercase font-extrabold tracking-wider text-accentPrimary border-b border-borderMain/50 pb-2">
            Campaign Logs & Statuses
          </h3>

          <div className="flex-1 overflow-y-auto space-y-2 mt-4 text-xs font-semibold">
            {sendingLogs.map((log, idx) => (
              <div
                key={idx}
                className={`flex justify-between items-center p-3 rounded-lg border text-[11px] ${
                  log.status === 'sent'
                    ? 'bg-success/10 border-success/20 text-success'
                    : log.status === 'failed'
                    ? 'bg-error/10 border-error/20 text-error'
                    : log.status === 'sending'
                    ? 'bg-warning/10 border-warning/20 text-warning animate-pulse'
                    : 'bg-bgMain border-borderMain text-textSecondary'
                }`}
              >
                <span className="truncate max-w-[150px]">{log.email}</span>
                {log.status === 'sent' && (
                  <span className="flex items-center gap-0.5">
                    <CheckCircle2 size={12} />
                    Sent
                  </span>
                )}
                {log.status === 'failed' && (
                  <span className="flex items-center gap-0.5" title={log.error}>
                    <AlertCircle size={12} />
                    Failed
                  </span>
                )}
                {log.status === 'sending' && (
                  <span className="flex items-center gap-1">
                    <Loader2 size={11} className="animate-spin" />
                    Sending...
                  </span>
                )}
                {log.status === 'pending' && <span>Pending</span>}
              </div>
            ))}

            {sendingLogs.length === 0 && (
              <div className="text-center py-20 text-textSecondary text-xs border border-dashed border-borderMain/30 rounded-xl bg-bgMain/10 flex flex-col items-center justify-center gap-1 h-full">
                <Mail size={24} className="text-textSecondary/50 mb-1" />
                <span>Logs will populate once you launch a campaign.</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
