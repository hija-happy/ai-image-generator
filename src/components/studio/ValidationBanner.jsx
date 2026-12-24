import { memo } from 'react';
import { AlertIcon, InfoIcon } from '../ui/Icons.jsx';

const ValidationBanner = memo(function ValidationBanner({
  errors = [],
  warnings = [],
  suggestedTones = [],
  onApplyTone,
}) {
  if (errors.length === 0 && warnings.length === 0) {
    return null;
  }

  return (
    <div className="space-y-2.5">
      {errors.length > 0 && (
        <div
          role="alert"
          className="rounded-xl border border-red-500/35 bg-red-500/10 p-3.5 text-sm text-red-200"
        >
          <div className="flex items-start gap-2.5">
            <AlertIcon className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
            <div className="space-y-1">
              <p className="font-medium text-red-100">Please fix before generating</p>
              <ul className="space-y-0.5 text-xs text-red-200/90">
                {errors.map((err, idx) => (
                  <li key={idx}>{err}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {warnings.length > 0 && (
        <div
          role="status"
          aria-live="polite"
          className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5 text-sm text-amber-100"
        >
          <div className="flex items-start gap-2.5">
            <InfoIcon className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
            <div className="space-y-2">
              <ul className="space-y-0.5 text-xs text-amber-100/90">
                {warnings.map((warn, idx) => (
                  <li key={idx}>{warn}</li>
                ))}
              </ul>
              {suggestedTones.length > 0 && onApplyTone && (
                <div className="flex flex-wrap gap-1.5">
                  {suggestedTones.map((tone) => (
                    <button
                      key={tone}
                      type="button"
                      onClick={() => onApplyTone(tone)}
                      className="rounded-full border border-amber-400/35 bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-medium text-amber-100 hover:bg-amber-500/25 transition-colors"
                    >
                      Use {tone}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
});

export default ValidationBanner;
