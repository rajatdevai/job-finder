import React, { useState } from 'react';
import { useSettingsStore } from '../../store/settingsStore';
import { Key, AlertTriangle, Check, ExternalLink } from 'lucide-react';
import toast from 'react-hot-toast';

/**
 * ApiKeyModal component that prompts for the OpenAI API Key.
 * Non-dismissible if no key exists.
 */
export default function ApiKeyModal() {
  const { openaiKey, setOpenaiKey, isKeyModalOpen, setKeyModalOpen, validateKey } = useSettingsStore();
  const [inputValue, setInputValue] = useState(openaiKey);
  const [isValidating, setIsValidating] = useState(false);
  const [validationError, setValidationError] = useState('');

  if (!isKeyModalOpen && openaiKey) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!inputValue.trim()) {
      setValidationError('API Key is required.');
      return;
    }
    setValidationError('');
    setIsValidating(true);
    
    const isValid = await validateKey(inputValue.trim());
    setIsValidating(false);
    
    if (isValid) {
      setOpenaiKey(inputValue.trim());
      setKeyModalOpen(false);
      toast.success('OpenAI API Key validated and saved successfully!');
    } else {
      setValidationError('Invalid OpenAI API Key. Please verify and try again.');
      toast.error('API key verification failed.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md px-4">
      <div className="w-full max-w-md bg-bgCard border border-borderMain rounded-xl p-6 shadow-2xl relative overflow-hidden">
        {/* Decorative Top Accent */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-accentPrimary via-indigo-400 to-purple-500" />
        
        <div className="flex flex-col items-center text-center mt-2">
          <div className="p-3 bg-accentPrimary/10 border border-accentPrimary/20 rounded-full text-accentPrimary mb-4">
            <Key size={32} className="animate-pulse" />
          </div>
          
          <h2 className="text-2xl font-bold text-textPrimary tracking-tight">
            Welcome to Job-Jarvis
          </h2>
          <p className="text-sm text-textSecondary mt-2">
            Your personal AI-powered job hunting assistant. Provide your OpenAI API key to get started.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-textSecondary mb-2">
              OpenAI API Key
            </label>
            <div className="relative">
              <input
                type="password"
                placeholder="sk-..."
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                disabled={isValidating}
                className="w-full bg-bgMain border border-borderMain rounded-lg py-2.5 pl-3 pr-10 text-sm text-textPrimary placeholder:text-textSecondary/50 focus:outline-none focus:border-accentPrimary transition"
              />
              {openaiKey && (
                <button
                  type="button"
                  onClick={() => {
                    setKeyModalOpen(false);
                  }}
                  className="absolute right-3 top-3 text-xs text-textSecondary hover:text-textPrimary"
                >
                  Cancel
                </button>
              )}
            </div>
            {validationError && (
              <div className="flex items-center gap-1.5 mt-2 text-xs text-error">
                <AlertTriangle size={14} />
                <span>{validationError}</span>
              </div>
            )}
          </div>

          <div className="text-xs bg-bgMain/60 border border-borderMain/50 rounded-lg p-3 text-textSecondary leading-relaxed">
            <div className="font-semibold text-textPrimary mb-1">Security note:</div>
            Your API key is stored strictly on your local browser database (`localStorage`) and is never uploaded to any external server (other than direct queries to OpenAI's endpoint).
          </div>

          <div className="flex flex-col gap-3">
            <button
              type="submit"
              disabled={isValidating}
              className="w-full bg-accentPrimary hover:bg-accentHover text-white text-sm font-semibold py-2.5 rounded-lg transition flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isValidating ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Verifying...
                </>
              ) : (
                <>
                  <Check size={16} />
                  Validate & Save Key
                </>
              )}
            </button>
            
            <a
              href="https://platform.openai.com/api-keys"
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-accentPrimary hover:underline flex items-center justify-center gap-1 mt-1 font-semibold"
            >
              Get OpenAI Key from developer dashboard
              <ExternalLink size={12} className="inline ml-0.5" />
            </a>
          </div>
        </form>
      </div>
    </div>
  );
}
