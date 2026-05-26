import React from 'react';
import ReactMarkdown from 'react-markdown';
import { DollarSign, Landmark, TrendingUp, HelpCircle } from 'lucide-react';

/**
 * SalaryCard component that parses and displays salary ranges.
 * @param {object} props
 * @param {string} props.salaryData
 */
export default function SalaryCard({ salaryData = '' }) {
  if (!salaryData) return null;

  // Extract ranges
  const parseRange = (level) => {
    const regex = new RegExp(`${level}\\s*level\\s*(?:\\([^)]*\\))?\\s*:\\s*(?:₹|INR)?\\s*(\\d+(?:\\.\\d+)?)\\s*(?:-|to)\\s*(?:₹|INR)?\\s*(\\d+(?:\\.\\d+)?)\\s*LPA`, 'i');
    const match = salaryData.match(regex);
    if (match) {
      return { min: parseFloat(match[1]), max: parseFloat(match[2]) };
    }
    return null;
  };

  const entry = parseRange('entry');
  const mid = parseRange('mid');
  const senior = parseRange('senior');

  const maxVal = Math.max(
    entry?.max || 0,
    mid?.max || 0,
    senior?.max || 0,
    1 // fallback prevent div-by-zero
  );

  return (
    <div className="bg-bgCard border border-borderMain rounded-xl p-5 mt-2 w-full max-w-3xl space-y-4 text-textPrimary">
      <div className="flex items-center gap-2 border-b border-borderMain/50 pb-3">
        <div className="p-2 bg-success/15 border border-success/30 rounded-lg text-success">
          <Landmark size={20} />
        </div>
        <div>
          <h4 className="text-sm font-bold">Salary Intelligence Estimate</h4>
          <p className="text-xs text-textSecondary font-medium">Scraped and compiled pay ranges (LPA)</p>
        </div>
      </div>

      {/* Visual Salary Chart */}
      {(entry || mid || senior) && (
        <div className="bg-bgMain/40 border border-borderMain/50 rounded-xl p-4 space-y-3.5">
          <h5 className="text-[10px] uppercase font-bold tracking-wider text-textSecondary flex items-center gap-1">
            <TrendingUp size={12} className="text-success" />
            Salary Bands (INR LPA)
          </h5>

          <div className="space-y-3">
            {/* Entry Level */}
            {entry && (
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-textSecondary">Entry Level (0-2 yrs)</span>
                  <span className="text-textPrimary">₹{entry.min} - ₹{entry.max} LPA</span>
                </div>
                <div className="w-full bg-borderMain/40 h-2.5 rounded-full overflow-hidden relative">
                  <div
                    className="absolute bg-gradient-to-r from-success/80 to-success h-full rounded-full"
                    style={{
                      left: `${(entry.min / maxVal) * 100}%`,
                      width: `${((entry.max - entry.min) / maxVal) * 100}%`
                    }}
                  />
                </div>
              </div>
            )}

            {/* Mid Level */}
            {mid && (
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-textSecondary">Mid Level (3-5 yrs)</span>
                  <span className="text-textPrimary">₹{mid.min} - ₹{mid.max} LPA</span>
                </div>
                <div className="w-full bg-borderMain/40 h-2.5 rounded-full overflow-hidden relative">
                  <div
                    className="absolute bg-gradient-to-r from-accentPrimary/80 to-accentPrimary h-full rounded-full"
                    style={{
                      left: `${(mid.min / maxVal) * 100}%`,
                      width: `${((mid.max - mid.min) / maxVal) * 100}%`
                    }}
                  />
                </div>
              </div>
            )}

            {/* Senior Level */}
            {senior && (
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-textSecondary">Senior Level (6+ yrs)</span>
                  <span className="text-textPrimary">₹{senior.min} - ₹{senior.max} LPA</span>
                </div>
                <div className="w-full bg-borderMain/40 h-2.5 rounded-full overflow-hidden relative">
                  <div
                    className="absolute bg-gradient-to-r from-purple-500/80 to-purple-500 h-full rounded-full"
                    style={{
                      left: `${(senior.min / maxVal) * 100}%`,
                      width: `${((senior.max - senior.min) / maxVal) * 100}%`
                    }}
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Markdown synthesized content */}
      <div className="prose max-w-none text-sm leading-relaxed text-textSecondary">
        <ReactMarkdown>{salaryData}</ReactMarkdown>
      </div>
    </div>
  );
}
