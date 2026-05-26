import React from 'react';
import ReactMarkdown from 'react-markdown';
import { Award } from 'lucide-react';

/**
 * GapAnalysis component that displays the ATS alignment report.
 * @param {object} props
 * @param {string} props.analysisText
 */
export default function GapAnalysis({ analysisText = '' }) {
  if (!analysisText) return null;

  // Extract score out of 10 from the text using regex
  const scoreMatch = analysisText.match(/(?:Overall Match Score|Score|Rating)\s*(?:[#:\-\s]*)\s*(\d+(?:\.\d+)?)\s*\/\s*10/i) 
    || analysisText.match(/(\d+(?:\.\d+)?)\s*\/\s*10/i);
  const score = scoreMatch ? parseFloat(scoreMatch[1]) : null;

  const getScoreColor = (val) => {
    if (val >= 7) return 'text-success border-success/30 bg-success/10';
    if (val >= 5) return 'text-warning border-warning/30 bg-warning/10';
    return 'text-error border-error/30 bg-error/10';
  };

  return (
    <div className="bg-bgCard border border-borderMain rounded-xl p-5 mt-2 w-full max-w-3xl space-y-4">
      {score !== null && (
        <div className="flex items-center justify-between bg-bgMain/40 border border-borderMain/50 rounded-xl p-4">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-accentPrimary/10 border border-accentPrimary/20 rounded-full text-accentPrimary">
              <Award size={24} />
            </div>
            <div>
              <h4 className="text-sm font-bold text-textPrimary">ATS Alignment Analysis</h4>
              <p className="text-xs text-textSecondary font-medium">Estimated job compatibility index</p>
            </div>
          </div>
          <div className={`flex flex-col items-center justify-center border px-4 py-2 rounded-xl text-center shrink-0 ${getScoreColor(score)}`}>
            <span className="text-2xl font-extrabold leading-none">{score}</span>
            <span className="text-[10px] font-bold uppercase tracking-wider mt-1">/ 10 Score</span>
          </div>
        </div>
      )}

      <div className="prose max-w-none text-sm leading-relaxed text-textSecondary border-t border-borderMain/30 pt-3">
        <ReactMarkdown>{analysisText}</ReactMarkdown>
      </div>
    </div>
  );
}
