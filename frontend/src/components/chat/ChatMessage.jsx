import React from 'react';
import ReactMarkdown from 'react-markdown';
import { Bot, User } from 'lucide-react';
import JobList from '../jobs/JobList';
import HrEmailSelector from '../email/HrEmailSelector';
import GapAnalysis from '../resume/GapAnalysis';
import EmailPreview from '../email/EmailPreview';
import SalaryCard from '../salary/SalaryCard';

/**
 * ChatMessage component rendering bubbles, user/assistant styling, and tool widgets.
 * @param {object} props
 * @param {object} props.message
 */
export default function ChatMessage({ message }) {
  const isAssistant = message.sender === 'assistant';
  const timeString = message.timestamp
    ? new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : '';

  return (
    <div className={`flex gap-3 mb-5 ${isAssistant ? 'justify-start' : 'justify-end animate-fade-in'}`}>
      {isAssistant && (
        <div className="w-8 h-8 rounded-full bg-accentPrimary/20 flex items-center justify-center text-accentPrimary border border-accentPrimary/10 shrink-0 select-none">
          <Bot size={16} />
        </div>
      )}

      <div className="flex flex-col max-w-[85%]">
        <div className={`rounded-2xl p-4 border shadow-sm relative overflow-hidden ${
          isAssistant
            ? 'bg-bgCard border-borderMain rounded-bl-none text-textPrimary'
            : 'bg-accentPrimary border-accentPrimary/30 text-white rounded-br-none'
        }`}>
          <div className="prose max-w-none text-sm leading-relaxed">
            {isAssistant ? (
              <ReactMarkdown>{message.text}</ReactMarkdown>
            ) : (
              <p className="whitespace-pre-line text-textPrimary/95">{message.text}</p>
            )}
          </div>

          {/* Embedded Tool Interfaces */}
          {isAssistant && message.toolData && (
            <div className="mt-4 border-t border-borderMain/30 pt-3">
              {message.intent === 'JOB_SEARCH' && Array.isArray(message.toolData) && (
                <JobList jobs={message.toolData} inline={true} />
              )}
              {message.intent === 'HR_EMAIL_FIND' && Array.isArray(message.toolData) && (
                <HrEmailSelector emails={message.toolData} company={message.company || message.extractedCompany} />
              )}
              {message.intent === 'EMAIL_DRAFT' && typeof message.toolData === 'object' && (
                <EmailPreview draft={message.toolData} />
              )}
            </div>
          )}

          {/* Fallbacks for markdown-only tool renderings */}
          {isAssistant && !message.toolData && (
            <>
              {message.intent === 'GAP_ANALYSIS' && message.text.includes('/10') && (
                <div className="mt-4 border-t border-borderMain/30 pt-3">
                  <GapAnalysis analysisText={message.text} />
                </div>
              )}
              {message.intent === 'SALARY_CHECK' && message.text.includes('LPA') && (
                <div className="mt-4 border-t border-borderMain/30 pt-3">
                  <SalaryCard salaryData={message.text} />
                </div>
              )}
            </>
          )}
        </div>
        
        {/* Timestamp */}
        <span className={`text-[10px] text-textSecondary mt-1 px-1 font-medium ${isAssistant ? 'text-left' : 'text-right'}`}>
          {timeString}
        </span>
      </div>

      {!isAssistant && (
        <div className="w-8 h-8 rounded-full bg-borderMain flex items-center justify-center text-textSecondary border border-borderMain shrink-0 select-none">
          <User size={16} />
        </div>
      )}
    </div>
  );
}
