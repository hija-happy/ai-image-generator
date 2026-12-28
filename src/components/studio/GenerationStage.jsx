import { memo, useRef } from 'react';
import { useGsapMotion } from '../../hooks/useGsapMotion.js';
import { ASPECT_RATIOS } from '../../utils/uxGuards.js';
import {
  AlertIcon,
  ClockIcon,
  DownloadIcon,
  ImageIcon,
  MaximizeIcon,
  RefreshIcon,
  SparklesIcon,
} from '../ui/Icons.jsx';

const ASPECT_CLASS = {
  '16:9': 'aspect-[16/9]',
  '4:3': 'aspect-[4/3]',
  '1:1': 'aspect-square max-w-[560px] mx-auto',
};

function formatDuration(ms) {
  return `${(ms / 1000).toFixed(1)}s`;
}

const GenerationStage = memo(function GenerationStage({
  activeImage,
  aspectRatio,
  isLoading,
  stageLabel,
  elapsedMs,
  error,
  onRetry,
  onDownload,
  onOpenLightbox,
  onCancel,
}) {
  const revealRef = useRef(null);
  const ratioMeta = ASPECT_RATIOS.find((item) => item.value === aspectRatio) || ASPECT_RATIOS[0];
  const frameClass = ASPECT_CLASS[aspectRatio] || ASPECT_CLASS['16:9'];

  useGsapMotion(
    revealRef,
    (gsap) => {
      if (!activeImage || isLoading) return;
      gsap.fromTo(
        revealRef.current,
        { opacity: 0, scale: 0.985, y: 8 },
        { opacity: 1, scale: 1, y: 0, duration: 0.45, ease: 'power3.out', force3D: true }
      );
    },
    [activeImage?.id, isLoading]
  );

  if (isLoading) {
    return (
      <section
        aria-live="polite"
        aria-busy="true"
        className="studio-card rounded-2xl p-5 sm:p-6"
      >
        <div
          className={`skeleton-shimmer relative w-full overflow-hidden rounded-xl border border-violet-500/25 bg-[#12121a] ${frameClass}`}
        >
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-violet-400/30 bg-violet-500/15 text-violet-300">
              <SparklesIcon className="h-5 w-5 animate-pulse" />
            </div>
            <div className="space-y-1">
              <p className="text-sm font-semibold text-white">{stageLabel}</p>
              <p className="font-mono-tabular flex items-center justify-center gap-1.5 text-xs text-[#9898a6]">
                <ClockIcon />
                <span>{formatDuration(elapsedMs)}</span>
                <span>·</span>
                <span>{ratioMeta.dimensions}</span>
              </p>
            </div>
            <button
              type="button"
              onClick={onCancel}
              className="mt-2 rounded-lg border border-white/15 bg-white/[0.06] px-3.5 py-1.5 text-xs font-medium text-[#e4e4ee] hover:bg-white/10 transition-colors"
            >
              Cancel generation
            </button>
          </div>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section
        role="alert"
        className="studio-card rounded-2xl border-red-500/30 p-6 sm:p-8"
      >
        <div className="mx-auto flex max-w-md flex-col items-center text-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-red-500/30 bg-red-500/10 text-red-400">
            <AlertIcon className="h-6 w-6" />
          </div>
          <div className="space-y-1.5">
            <h2 className="text-base font-semibold text-white">Generation failed</h2>
            <p className="text-sm text-[#b9b9c8] leading-relaxed">{error.message}</p>
          </div>
          <button
            type="button"
            onClick={onRetry}
            className="btn-primary px-5 py-2.5 text-sm"
          >
            <RefreshIcon className="h-4 w-4" />
            <span>Try Again</span>
          </button>
        </div>
      </section>
    );
  }

  if (activeImage) {
    return (
      <section className="studio-card rounded-2xl p-4 sm:p-5 space-y-4">
        <div
          ref={revealRef}
          className={`group relative overflow-hidden rounded-xl border border-white/[0.08] bg-[#0b0b10] ${
            ASPECT_CLASS[activeImage.aspectRatio] || ASPECT_CLASS['16:9']
          }`}
        >
          <button
            type="button"
            onClick={() => onOpenLightbox(activeImage)}
            aria-label="Inspect generated image fullscreen"
            className="block h-full w-full cursor-zoom-in"
          >
            <img
              src={activeImage.url}
              alt={`Generated hero visual for ${activeImage.formData?.productName || 'product'}`}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.015]"
            />
          </button>
          <button
            type="button"
            onClick={() => onOpenLightbox(activeImage)}
            aria-label="Expand image preview"
            className="absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-[#09090d]/70 text-white opacity-90 backdrop-blur-md hover:bg-[#09090d]/90 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100 transition-opacity"
          >
            <MaximizeIcon className="h-4 w-4" />
          </button>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <h2 className="truncate text-sm font-semibold text-white">
              {activeImage.formData?.productName || 'Untitled Hero Visual'}
            </h2>
            <p className="font-mono-tabular mt-0.5 text-xs text-[#9898a6]">
              {activeImage.formData?.industry} · {activeImage.formData?.visualStyle} · {activeImage.aspectRatio}
              {activeImage.durationMs ? ` · ${formatDuration(activeImage.durationMs)}` : ''}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onOpenLightbox(activeImage)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.1] bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-[#e4e4ee] hover:bg-white/[0.09] transition-colors"
            >
              <MaximizeIcon className="h-3.5 w-3.5" />
              <span>Preview</span>
            </button>
            <button
              type="button"
              onClick={() => onDownload(activeImage)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-violet-400/40 bg-violet-500/15 px-3.5 py-2 text-xs font-medium text-violet-100 hover:bg-violet-500/25 transition-colors"
            >
              <DownloadIcon className="h-3.5 w-3.5" />
              <span>Download PNG</span>
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="studio-card rounded-2xl p-5 sm:p-6">
      <div
        className={`flex w-full flex-col items-center justify-center gap-4 rounded-xl border border-dashed border-white/[0.12] bg-[#0d0d14]/70 p-8 text-center ${frameClass}`}
      >
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-white/[0.08] bg-white/[0.03] text-violet-300">
          <ImageIcon className="h-7 w-7" />
        </div>
        <div className="max-w-sm space-y-1.5">
          <h2 className="text-base font-semibold text-white">Your studio canvas is ready</h2>
          <p className="text-sm text-[#9898a6] leading-relaxed">
            Pick a quick preset or describe your product on the left, then generate a hero visual sized to{' '}
            <span className="font-mono-tabular text-[#d4d4df]">{ratioMeta.dimensions}</span>.
          </p>
        </div>
      </div>
    </section>
  );
});

export default GenerationStage;
