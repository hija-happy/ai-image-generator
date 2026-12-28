import { memo } from 'react';
import { ASPECT_RATIOS } from '../../utils/uxGuards.js';

const RATIO_SHAPE = {
  '16:9': 'w-9 h-5',
  '4:3': 'w-8 h-6',
  '1:1': 'w-6 h-6',
};

const AspectRatioSelector = memo(function AspectRatioSelector({ value, onChange }) {
  return (
    <fieldset className="space-y-2">
      <legend className="text-xs font-medium uppercase tracking-wider text-[#9898a6]">
        Aspect Ratio
      </legend>
      <div className="grid grid-cols-3 gap-2">
        {ASPECT_RATIOS.map((ratio) => {
          const active = value === ratio.value;
          return (
            <button
              key={ratio.value}
              type="button"
              onClick={() => onChange(ratio.value)}
              aria-pressed={active}
              className={`flex flex-col items-center justify-center gap-1.5 rounded-xl border p-3 text-center transition-all ${
                active
                  ? 'border-violet-400/70 bg-violet-500/15 text-white shadow-inner shadow-violet-500/10'
                  : 'border-white/[0.08] bg-[#181822]/70 text-[#a1a1b5] hover:border-white/20 hover:text-white'
              }`}
            >
              <span className="flex h-7 items-center justify-center">
                <span
                  className={`${RATIO_SHAPE[ratio.value] || 'w-7 h-5'} rounded-[4px] border-2 transition-colors ${
                    active ? 'border-violet-300 bg-violet-400/20' : 'border-white/25'
                  }`}
                />
              </span>
              <span className="font-mono-tabular text-xs font-semibold">{ratio.value}</span>
              <span className="text-[10px] text-[#8d8d9e] leading-tight">{ratio.hint}</span>
            </button>
          );
        })}
      </div>
    </fieldset>
  );
});

export default AspectRatioSelector;
