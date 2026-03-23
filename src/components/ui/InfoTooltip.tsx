import { useState } from 'react';

interface InfoTooltipProps {
  text: string;
}

export function InfoTooltip({ text }: InfoTooltipProps) {
  const [isVisible, setIsVisible] = useState(false);

  return (
    <span className="relative inline-block">
      <button
        type="button"
        className="w-4 h-4 rounded-full bg-[#3b82f6] text-white text-xs
          flex items-center justify-center cursor-help hover:bg-[#2563eb]
          focus:outline-none focus:ring-2 focus:ring-[#3b82f6] focus:ring-offset-1"
        onMouseEnter={() => setIsVisible(true)}
        onMouseLeave={() => setIsVisible(false)}
        onFocus={() => setIsVisible(true)}
        onBlur={() => setIsVisible(false)}
        onKeyDown={(e) => { if (e.key === 'Escape') setIsVisible(false); }}
        aria-label="Information"
      >
        ?
      </button>
      {isVisible && (
        <div className="absolute z-50 bottom-full left-1/2 -translate-x-1/2 mb-2
          w-64 p-2 bg-[#1e293b] text-white text-xs rounded-md shadow-lg"
          role="tooltip"
        >
          {text}
          <div className="absolute top-full left-1/2 -translate-x-1/2
            border-4 border-transparent border-t-[#1e293b]" />
        </div>
      )}
    </span>
  );
}
