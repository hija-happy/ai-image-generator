import { memo, useCallback, useState } from 'react';
import { MAX_PROMPT_LENGTH } from '../../utils/promptLayers/promptBuilder.js';
import { CheckIcon, ChevronDownIcon, CopyIcon } from '../ui/Icons.jsx';

const PromptInspector = memo(function PromptInspector({ prompt }) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const length = prompt.length;
  const nearLimit = length > MAX_PROMPT_LENGTH * 0.85;
  const overLimit = length > MAX_PROMPT_LENGTH;

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(prompt);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }, [prompt]);

  return (
    <div className="rounded-xl border border-white/[0.08] bg-[#111118]/80 overflow-hidden">
      <div className="flex items-center justify-between gap-2 px-3.5 py-2.5">
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
          className="flex flex-1 items-center gap-2 text-left text-xs font-medium text-[#d4d4df] hover:text-white transition-colors"
        >
          <ChevronDownIcon
            className={`h-4 w-4 text-[#8d8d9e] transition-transform duration-200 ${
              open ? 'rotate-180' : ''
            }`}
          />
          <span>Prompt Inspector</span>
          <span
            className={`ml-auto font-mono-tabular text-[11px] ${
              overLimit
                ? 'text-red-400'
                : nearLimit
                  ? 'text-amber-400'
                  : 'text-[#8d8d9e]'
            }`}
          >
            {length} / {MAX_PROMPT_LENGTH}
          </span>
        </button>

        <button
          type="button"
          onClick={handleCopy}
          aria-label="Copy assembled prompt"
          className="inline-flex items-center gap-1 rounded-lg border border-white/[0.08] bg-white/[0.04] px-2.5 py-1 text-[11px] font-medium text-[#d4d4df] hover:bg-white/[0.08] hover:text-white transition-colors"
        >
          {copied ? (
            <>
              <CheckIcon className="h-3.5 w-3.5 text-emerald-400" />
              <span>Copied</span>
            </>
          ) : (
            <>
              <CopyIcon className="h-3.5 w-3.5" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>

      {open && (
        <div className="border-t border-white/[0.06] bg-[#0b0b10] px-3.5 py-3">
          <pre className="font-mono-tabular max-h-48 overflow-y-auto whitespace-pre-wrap text-[11px] leading-relaxed text-[#b5b5c5]">
            {prompt}
          </pre>
          {overLimit && (
            <p className="mt-2 text-[11px] text-amber-300">
              Exceeds {MAX_PROMPT_LENGTH} characters; proxy will cleanly truncate at the nearest sentence boundary.
            </p>
          )}
        </div>
      )}
    </div>
  );
});

export default PromptInspector;
