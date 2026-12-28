import { useEffect, useRef } from 'react';
import { useGsapMotion } from '../../hooks/useGsapMotion.js';
import { CloseIcon, DownloadIcon, RefreshIcon } from '../ui/Icons.jsx';

export default function ImageLightbox({ item, onClose, onDownload, onRemix }) {
  const modalRef = useRef(null);
  const closeBtnRef = useRef(null);

  useEffect(() => {
    if (!item) return undefined;
    const previousFocus = document.activeElement;
    closeBtnRef.current?.focus();

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      if (previousFocus && typeof previousFocus.focus === 'function') {
        previousFocus.focus();
      }
    };
  }, [item, onClose]);

  useGsapMotion(
    modalRef,
    (gsap) => {
      if (!item) return;
      gsap.fromTo(
        modalRef.current,
        { opacity: 0, scale: 0.96 },
        { opacity: 1, scale: 1, duration: 0.22, ease: 'power2.out', force3D: true }
      );
    },
    [item?.id]
  );

  if (!item) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Preview for ${item.formData?.productName || 'generated image'}`}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={modalRef}
        className="relative flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#111118] shadow-2xl"
      >
        <header className="flex items-center justify-between gap-3 border-b border-white/[0.08] px-5 py-3.5">
          <div className="min-w-0">
            <h2 className="truncate text-sm font-semibold text-white">
              {item.formData?.productName || 'Generated Hero Visual'}
            </h2>
            <p className="font-mono-tabular text-xs text-[#9898a6]">
              {item.formData?.productCategory} · {item.formData?.industry} · {item.aspectRatio}
            </p>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close preview"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-[#d4d4df] hover:bg-white/10 hover:text-white transition-colors"
          >
            <CloseIcon />
          </button>
        </header>

        <div className="flex-1 overflow-auto bg-[#09090d] p-4 sm:p-6">
          <img
            src={item.url}
            alt={`Full preview of ${item.formData?.productName || 'hero visual'}`}
            className="mx-auto max-h-[60vh] w-auto rounded-xl border border-white/[0.08] object-contain"
          />
          <div className="mt-4 rounded-xl border border-white/[0.08] bg-[#111118] p-3.5">
            <p className="mb-1 text-[11px] font-medium uppercase tracking-wider text-[#9898a6]">
              Assembled Prompt
            </p>
            <p className="font-mono-tabular whitespace-pre-wrap text-[11px] leading-relaxed text-[#b9b9c8]">
              {item.prompt}
            </p>
          </div>
        </div>

        <footer className="flex flex-wrap items-center justify-end gap-2 border-t border-white/[0.08] px-5 py-3">
          <button
            type="button"
            onClick={() => {
              onRemix(item);
              onClose();
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.12] bg-white/[0.04] px-4 py-2 text-xs font-medium text-[#e4e4ee] hover:bg-white/10 transition-colors"
          >
            <RefreshIcon className="h-3.5 w-3.5" />
            <span>Remix Settings</span>
          </button>
          <button
            type="button"
            onClick={() => onDownload(item)}
            className="btn-primary px-4 py-2 text-xs"
          >
            <DownloadIcon className="h-3.5 w-3.5" />
            <span>Download PNG</span>
          </button>
        </footer>
      </div>
    </div>
  );
}
