import { memo } from 'react';
import {
  BACKGROUNDS,
  INDUSTRIES,
  PRODUCT_CATEGORIES,
  PROMPT_PRESETS,
  TONES,
  VISUAL_STYLES,
} from '../../utils/uxGuards.js';
import { SparklesIcon } from '../ui/Icons.jsx';
import AspectRatioSelector from './AspectRatioSelector.jsx';
import PromptInspector from './PromptInspector.jsx';
import ValidationBanner from './ValidationBanner.jsx';

const selectClass =
  'w-full rounded-xl border border-white/[0.09] bg-[#181822]/90 px-3.5 py-2.5 text-sm text-white transition-colors hover:border-white/20 focus:border-violet-400 focus:outline-none';

const labelClass = 'block text-xs font-medium uppercase tracking-wider text-[#9898a6] mb-1.5';

const PromptControls = memo(function PromptControls({
  formData,
  onChange,
  onApplyPreset,
  prompt,
  errors,
  warnings,
  suggestedTones,
  isLoading,
  onSubmit,
  onCancel,
}) {
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
      className="studio-card flex flex-col gap-5 rounded-2xl p-5"
      aria-label="Hero visual generator controls"
    >
      {/* Quick Presets */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium uppercase tracking-wider text-[#9898a6]">
            Quick Presets
          </span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {PROMPT_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => onApplyPreset(preset.data)}
              className="rounded-full border border-white/[0.09] bg-white/[0.03] px-3 py-1 text-xs font-medium text-[#c8c8d8] hover:border-violet-400/50 hover:bg-violet-500/15 hover:text-white transition-colors"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      <div className="h-px bg-white/[0.06]" />

      {/* Product Basics */}
      <div className="space-y-3.5">
        <div>
          <label htmlFor="productName" className={labelClass}>
            Product Name
          </label>
          <input
            id="productName"
            type="text"
            autoComplete="off"
            placeholder="e.g., VaultFlow, TracePilot…"
            value={formData.productName}
            onChange={(e) => onChange('productName', e.target.value)}
            className="w-full rounded-xl border border-white/[0.09] bg-[#181822]/90 px-3.5 py-2.5 text-sm text-white placeholder-[#6e6e7d] transition-colors hover:border-white/20 focus:border-violet-400 focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
          <div>
            <label htmlFor="productCategory" className={labelClass}>
              Category
            </label>
            <select
              id="productCategory"
              value={formData.productCategory}
              onChange={(e) => onChange('productCategory', e.target.value)}
              className={selectClass}
            >
              {PRODUCT_CATEGORIES.map((category) => (
                <option key={category} value={category} className="bg-[#111118] text-white">
                  {category}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="industry" className={labelClass}>
              Industry
            </label>
            <select
              id="industry"
              value={formData.industry}
              onChange={(e) => onChange('industry', e.target.value)}
              className={selectClass}
            >
              {INDUSTRIES.map((industry) => (
                <option key={industry} value={industry} className="bg-[#111118] text-white">
                  {industry}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="h-px bg-white/[0.06]" />

      {/* Visual Direction */}
      <div className="space-y-3.5">
        <div>
          <label htmlFor="tone" className={labelClass}>
            Tone
          </label>
          <select
            id="tone"
            value={formData.tone}
            onChange={(e) => onChange('tone', e.target.value)}
            className={selectClass}
          >
            {TONES.map((tone) => (
              <option key={tone.value} value={tone.value} className="bg-[#111118] text-white">
                {tone.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="visualStyle" className={labelClass}>
            Visual Style
          </label>
          <select
            id="visualStyle"
            value={formData.visualStyle}
            onChange={(e) => onChange('visualStyle', e.target.value)}
            className={selectClass}
          >
            {VISUAL_STYLES.map((style) => (
              <option key={style} value={style} className="bg-[#111118] text-white">
                {style}
              </option>
            ))}
          </select>
        </div>

        <fieldset className="space-y-2">
          <legend className="text-xs font-medium uppercase tracking-wider text-[#9898a6]">
            Background Mood
          </legend>
          <div className="grid grid-cols-3 gap-1.5 rounded-xl border border-white/[0.07] bg-[#0e0e14] p-1">
            {BACKGROUNDS.map((bg) => {
              const active = formData.background === bg;
              return (
                <button
                  key={bg}
                  type="button"
                  onClick={() => onChange('background', bg)}
                  aria-pressed={active}
                  className={`rounded-lg px-2 py-2 text-xs font-medium transition-all ${
                    active
                      ? 'bg-[#222230] text-white shadow-sm'
                      : 'text-[#9898a6] hover:text-white'
                  }`}
                >
                  {bg === 'Soft gradient' ? 'Gradient' : bg}
                </button>
              );
            })}
          </div>
        </fieldset>

        <AspectRatioSelector
          value={formData.aspectRatio}
          onChange={(ratio) => onChange('aspectRatio', ratio)}
        />
      </div>

      {/* Validation Feedback */}
      <ValidationBanner
        errors={errors}
        warnings={warnings}
        suggestedTones={suggestedTones}
        onApplyTone={(tone) => onChange('tone', tone)}
      />

      {/* Prompt Inspector */}
      <PromptInspector prompt={prompt} />

      {/* Action Buttons */}
      <div className="flex items-center gap-2 pt-1">
        <button
          type="submit"
          disabled={isLoading}
          className="btn-primary flex-1 px-5 py-3 text-sm"
        >
          {isLoading ? (
            <>
              <span className="h-4 w-4 rounded-full border-2 border-white/35 border-t-white animate-spin" />
              <span>Generating…</span>
            </>
          ) : (
            <>
              <SparklesIcon className="h-4 w-4" />
              <span>Generate Hero Visual</span>
            </>
          )}
        </button>

        {isLoading && (
          <button
            type="button"
            onClick={onCancel}
            className="rounded-xl border border-white/15 bg-white/[0.05] px-4 py-3 text-sm font-medium text-[#e4e4ee] hover:bg-white/10 transition-colors"
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
});

export default PromptControls;
