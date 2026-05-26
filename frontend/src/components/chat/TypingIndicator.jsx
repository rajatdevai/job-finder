import React from 'react';

/**
 * Animated typing indicator for assistant responses.
 */
export default function TypingIndicator() {
  return (
    <div className="flex justify-start items-end gap-2 mb-4">
      <div className="w-8 h-8 rounded-full bg-accentPrimary/20 flex items-center justify-center text-accentPrimary border border-accentPrimary/10">
        <span className="text-xs font-bold">AI</span>
      </div>
      <div className="bg-bgCard border border-borderMain rounded-2xl rounded-bl-none px-4 py-3.5 shadow-sm flex items-center gap-1.5 h-10">
        <div className="pulsing-dot" />
        <div className="pulsing-dot" />
        <div className="pulsing-dot" />
      </div>
    </div>
  );
}
