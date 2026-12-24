import { memo, useRef } from 'react';
import { useGsapMotion } from '../../hooks/useGsapMotion.js';
import { DownloadIcon, MaximizeIcon, RefreshIcon, TrashIcon } from '../ui/Icons.jsx';

function formatTimeAgo(timestamp) {
  const diffSec = Math.max(1, Math.floor((Date.now() - timestamp) / 1000));
  if (diffSec < 60) return 'just now';
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
  return `${Math.floor(diffSec / 86400)}d ago`;
}

const HistoryGallery = memo(function HistoryGallery({
  items,
  activeId,
  storageMode,
  onSelect,
  onRemix,
  onDownload,
  onDelete,
  onClear,
  onOpenLightbox,
}) {
  const gridRef = useRef(null);

  useGsapMotion(
    gridRef,
    (gsap) => {
      const cards = gridRef.current?.querySelectorAll('[data-gallery-card]');
      if (!cards?.length) return;
      gsap.fromTo(
        cards[0],
        { opacity: 0, y: 10 },
        { opacity: 1, y: 0, duration: 0.3, ease: 'power2.out', force3D: true }
      );
    },
    [items.length]
  );

  if (!items.length) {
    return null;
  }

  return (
    <section aria-label="Generation history" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <h2 className="text-sm font-semibold text-white">Generation History</h2>
          <span className="font-mono-tabular rounded-full border border-white/[0.08] bg-white/[0.04] px-2 py-0.5 text-[11px] text-[#a1a1b5]">
            {items.length}
          </span>
          {storageMode === 'memory' && (
            <span className="text-[11px] text-amber-300/90">Session only</span>
          )}
        </div>
        <button
          type="button"
          onClick={onClear}
          className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.08] px-2.5 py-1 text-xs font-medium text-[#a1a1b5] hover:border-red-400/35 hover:bg-red-500/10 hover:text-red-200 transition-colors"
        >
          <TrashIcon className="h-3.5 w-3.5" />
          <span>Clear all</span>
        </button>
      </div>

      <div
        ref={gridRef}
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3"
      >
        {items.map((item) => {
          const isActive = item.id === activeId;
          return (
            <article
              key={item.id}
              data-gallery-card
              className={`group overflow-hidden rounded-xl border transition-all ${
                isActive
                  ? 'border-violet-400/60 bg-[#151520]'
                  : 'border-white/[0.08] bg-[#111118]/85 hover:border-white/20'
              }`}
            >
              <button
                type="button"
                onClick={() => onSelect(item)}
                className="relative block aspect-[16/10] w-full overflow-hidden bg-[#0a0a10] text-left"
              >
                <img
                  src={item.url}
                  alt={`History visual for ${item.formData?.productName || 'product'}`}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
                <span className="font-mono-tabular absolute left-2 top-2 rounded-md border border-white/15 bg-[#09090d]/75 px-1.5 py-0.5 text-[10px] font-medium text-white backdrop-blur-sm">
                  {item.aspectRatio}
                </span>
              </button>

              <div className="space-y-2.5 p-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="truncate text-xs font-semibold text-white">
                      {item.formData?.productName || 'Untitled Visual'}
                    </h3>
                    <p className="truncate text-[11px] text-[#8d8d9e]">
                      {item.formData?.industry} · {formatTimeAgo(item.createdAt)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-1 border-t border-white/[0.06] pt-2">
                  <button
                    type="button"
                    onClick={() => onRemix(item)}
                    className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium text-[#c8c8d8] hover:bg-violet-500/15 hover:text-violet-200 transition-colors"
                  >
                    <RefreshIcon className="h-3 w-3" />
                    <span>Remix</span>
                  </button>
                  <div className="flex items-center gap-0.5">
                    <button
                      type="button"
                      onClick={() => onOpenLightbox(item)}
                      aria-label={`Preview ${item.formData?.productName || 'image'}`}
                      className="rounded-md p-1.5 text-[#a1a1b5] hover:bg-white/[0.08] hover:text-white transition-colors"
                    >
                      <MaximizeIcon className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDownload(item)}
                      aria-label={`Download ${item.formData?.productName || 'image'}`}
                      className="rounded-md p-1.5 text-[#a1a1b5] hover:bg-white/[0.08] hover:text-white transition-colors"
                    >
                      <DownloadIcon className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(item.id)}
                      aria-label={`Delete ${item.formData?.productName || 'image'}`}
                      className="rounded-md p-1.5 text-[#a1a1b5] hover:bg-red-500/15 hover:text-red-300 transition-colors"
                    >
                      <TrashIcon className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
});

export default HistoryGallery;
