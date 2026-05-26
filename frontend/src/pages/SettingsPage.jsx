import React, { useState } from 'react';
import { useSettingsStore } from '../store/settingsStore';
import { Settings, Save, Trash2, Key, Mail, ExternalLink, HelpCircle } from 'lucide-react';
import toast from 'react-hot-toast';

/**
 * SettingsPage allowing users to manage credentials and integrations.
 */
export default function SettingsPage() {
  const settings = useSettingsStore();

  const [openaiKey, setOpenaiKey] = useState(settings.openaiKey);
  const [googleKey, setGoogleKey] = useState(settings.googleKey);
  const [googleCx, setGoogleCx] = useState(settings.googleCx);
  const [gmailUser, setGmailUser] = useState(settings.gmailUser);
  const [gmailAppPassword, setGmailAppPassword] = useState(settings.gmailAppPassword);
  const [hunterKey, setHunterKey] = useState(settings.hunterKey);
  const [adzunaAppId, setAdzunaAppId] = useState(settings.adzunaAppId);
  const [adzunaApiKey, setAdzunaApiKey] = useState(settings.adzunaApiKey);
  const [jsearchApiKey, setJsearchApiKey] = useState(settings.jsearchApiKey);

  const handleSave = (e) => {
    e.preventDefault();
    settings.setOpenaiKey(openaiKey);
    settings.setGoogleKey(googleKey);
    settings.setGoogleCx(googleCx);
    settings.setGmailUser(gmailUser);
    settings.setGmailAppPassword(gmailAppPassword);
    settings.setHunterKey(hunterKey);
    settings.setAdzunaAppId(adzunaAppId);
    settings.setAdzunaApiKey(adzunaApiKey);
    settings.setJsearchApiKey(jsearchApiKey);
    toast.success('All configuration keys saved successfully!');
  };

  const handleClear = () => {
    if (confirm('Clear all cached credentials? This will wipe your keys from local storage.')) {
      settings.clearSettings();
      setOpenaiKey('');
      setGoogleKey('');
      setGoogleCx('');
      setGmailUser('');
      setGmailAppPassword('');
      setHunterKey('');
      setAdzunaAppId('');
      setAdzunaApiKey('');
      setJsearchApiKey('');
      toast.success('All local storage keys cleared.');
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto text-textPrimary">
      {/* Title */}
      <div>
        <h1 className="text-3xl font-extrabold text-textPrimary tracking-tight flex items-center gap-2 font-heading">
          <Settings size={28} className="text-accentPrimary" />
          Settings & Integrations
        </h1>
        <p className="text-sm text-textSecondary mt-1">
          Configure API keys, web discovery engines, and SMTP details.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Core OpenAI */}
        <div className="bg-bgCard border border-borderMain rounded-xl p-5 space-y-4">
          <h3 className="text-xs uppercase font-extrabold tracking-wider text-accentPrimary border-b border-borderMain/50 pb-2 flex items-center gap-1.5">
            <Key size={15} />
            AI Brain (OpenAI API)
          </h3>

          <div className="space-y-1.5 text-xs text-textSecondary">
            <label className="font-bold uppercase text-[10px]">OpenAI API Key</label>
            <input
              type="password"
              placeholder="sk-..."
              value={openaiKey}
              onChange={(e) => setOpenaiKey(e.target.value)}
              className="w-full bg-bgMain border border-borderMain/50 rounded-lg p-2.5 text-textPrimary focus:outline-none focus:border-accentPrimary"
            />
            <p className="text-[10px] text-textSecondary/70 mt-1">
              Required for intent classifications, parsing resumes, analyzing gaps, and syntheses.
            </p>
          </div>
        </div>

        {/* Gmail Outreach Credentials */}
        <div className="bg-bgCard border border-borderMain rounded-xl p-5 space-y-4">
          <h3 className="text-xs uppercase font-extrabold tracking-wider text-accentPrimary border-b border-borderMain/50 pb-2 flex items-center gap-1.5">
            <Mail size={15} />
            Cold Email Outreach SMTP (Gmail)
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-textSecondary">
            <div className="space-y-1.5">
              <label className="font-bold uppercase text-[10px]">Gmail Address</label>
              <input
                type="email"
                placeholder="your.gmail@gmail.com"
                value={gmailUser}
                onChange={(e) => setGmailUser(e.target.value)}
                className="w-full bg-bgMain border border-borderMain/50 rounded-lg p-2.5 text-textPrimary focus:outline-none focus:border-accentPrimary"
              />
            </div>
            <div className="space-y-1.5">
              <label className="font-bold uppercase text-[10px]">Gmail App Password</label>
              <input
                type="password"
                placeholder="xxxx xxxx xxxx xxxx"
                value={gmailAppPassword}
                onChange={(e) => setGmailAppPassword(e.target.value)}
                className="w-full bg-bgMain border border-borderMain/50 rounded-lg p-2.5 text-textPrimary focus:outline-none focus:border-accentPrimary"
              />
            </div>
          </div>

          <div className="text-[11px] bg-bgMain/60 border border-borderMain/50 rounded-xl p-3.5 text-textSecondary leading-relaxed space-y-1.5">
            <div className="font-bold text-textPrimary flex items-center gap-1">
              <HelpCircle size={14} className="text-warning" />
              How do I get a Gmail App Password?
            </div>
            <ol className="list-decimal pl-4 space-y-1">
              <li>Open your Google Account page and go to <strong>Security</strong>.</li>
              <li>Ensure <strong>2-Step Verification</strong> is enabled.</li>
              <li>Search for <strong>App Passwords</strong> in the top search bar.</li>
              <li>Create a new app entry (e.g. "Job-Jarvis") and copy the 16-character code here.</li>
            </ol>
          </div>
        </div>

        {/* Discovery & Verification Key stubs */}
        <div className="bg-bgCard border border-borderMain rounded-xl p-5 space-y-4">
          <h3 className="text-xs uppercase font-extrabold tracking-wider text-accentPrimary border-b border-borderMain/50 pb-2">
            Broad Discovery Engines (Google & Hunter.io)
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-textSecondary">
            <div className="space-y-1.5">
              <label className="font-bold uppercase text-[10px]">Google Custom Search API Key</label>
              <input
                type="password"
                placeholder="Google Search API key"
                value={googleKey}
                onChange={(e) => setGoogleKey(e.target.value)}
                className="w-full bg-bgMain border border-borderMain/50 rounded-lg p-2.5 text-textPrimary focus:outline-none focus:border-accentPrimary"
              />
            </div>
            <div className="space-y-1.5">
              <label className="font-bold uppercase text-[10px]">Google Search Engine ID (CX)</label>
              <input
                type="text"
                placeholder="Google CX ID"
                value={googleCx}
                onChange={(e) => setGoogleCx(e.target.value)}
                className="w-full bg-bgMain border border-borderMain/50 rounded-lg p-2.5 text-textPrimary focus:outline-none focus:border-accentPrimary"
              />
            </div>
            <div className="space-y-1.5 md:col-span-2">
              <label className="font-bold uppercase text-[10px]">Hunter.io API Key (Optional)</label>
              <input
                type="password"
                placeholder="Hunter.io private key"
                value={hunterKey}
                onChange={(e) => setHunterKey(e.target.value)}
                className="w-full bg-bgMain border border-borderMain/50 rounded-lg p-2.5 text-textPrimary focus:outline-none focus:border-accentPrimary"
              />
            </div>
          </div>
        </div>

        {/* Premium Job Boards */}
        <div className="bg-bgCard border border-borderMain rounded-xl p-5 space-y-4">
          <h3 className="text-xs uppercase font-extrabold tracking-wider text-accentPrimary border-b border-borderMain/50 pb-2">
            Premium Job Boards (Adzuna & JSearch)
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-textSecondary">
            <div className="space-y-1.5">
              <label className="font-bold uppercase text-[10px]">Adzuna App ID</label>
              <input
                type="text"
                placeholder="Adzuna App ID"
                value={adzunaAppId}
                onChange={(e) => setAdzunaAppId(e.target.value)}
                className="w-full bg-bgMain border border-borderMain/50 rounded-lg p-2.5 text-textPrimary focus:outline-none focus:border-accentPrimary"
              />
            </div>
            <div className="space-y-1.5">
              <label className="font-bold uppercase text-[10px]">Adzuna API Key</label>
              <input
                type="password"
                placeholder="Adzuna API Key"
                value={adzunaApiKey}
                onChange={(e) => setAdzunaApiKey(e.target.value)}
                className="w-full bg-bgMain border border-borderMain/50 rounded-lg p-2.5 text-textPrimary focus:outline-none focus:border-accentPrimary"
              />
            </div>
            <div className="space-y-1.5 md:col-span-2">
              <label className="font-bold uppercase text-[10px]">JSearch (RapidAPI) API Key</label>
              <input
                type="password"
                placeholder="JSearch API Key"
                value={jsearchApiKey}
                onChange={(e) => setJsearchApiKey(e.target.value)}
                className="w-full bg-bgMain border border-borderMain/50 rounded-lg p-2.5 text-textPrimary focus:outline-none focus:border-accentPrimary"
              />
            </div>
          </div>
          <div className="text-[10px] text-textSecondary/80 mt-1 flex flex-col gap-1">
            <span>• If these credentials are left blank, Job-Jarvis will automatically use Remotive and Arbeitnow free keyless search fallbacks.</span>
            <span>• Create a free developer account at <a href="https://developer.adzuna.com" target="_blank" rel="noreferrer" className="text-accentPrimary underline inline-flex items-center gap-0.5">Adzuna Developers <ExternalLink size={10} /></a> to get your free credentials.</span>
          </div>
        </div>

        {/* Controls */}
        <div className="flex justify-end gap-3.5 pt-4">
          <button
            type="button"
            onClick={handleClear}
            className="border border-error/30 hover:bg-error/15 text-error px-5 py-2.5 rounded-xl text-sm font-semibold transition flex items-center gap-1.5"
          >
            <Trash2 size={16} />
            Wipe Credentials
          </button>
          <button
            type="submit"
            className="bg-accentPrimary hover:bg-accentHover text-white px-5 py-2.5 rounded-xl text-sm font-semibold transition flex items-center gap-1.5 shadow-lg shadow-accentPrimary/10"
          >
            <Save size={16} />
            Save Configuration
          </button>
        </div>
      </form>
    </div>
  );
}
