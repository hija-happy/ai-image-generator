import { lazy, Suspense, useCallback, useMemo, useState } from 'react';
import AmbientBackdrop from '../components/layout/AmbientBackdrop.jsx';
import Navbar from '../components/layout/Navbar.jsx';
import GenerationStage from '../components/studio/GenerationStage.jsx';
import HistoryGallery from '../components/studio/HistoryGallery.jsx';
import PromptControls from '../components/studio/PromptControls.jsx';
import { useHistoryStore } from '../hooks/useHistoryStore.js';
import { useImageGenerator } from '../hooks/useImageGenerator.js';
import { downloadImageAsset } from '../services/imageApi.js';
import { buildPrompt } from '../utils/promptLayers/index.js';
import { getSuggestedTones, validateInputs } from '../utils/uxGuards.js';

const ImageLightbox = lazy(() => import('../components/studio/ImageLightbox.jsx'));

const INITIAL_FORM = {
  productName: '',
  productCategory: 'SaaS',
  industry: 'Fintech',
  tone: 'Clean & minimal',
  visualStyle: 'Minimalist photography',
  background: 'Dark',
  aspectRatio: '16:9',
};

const PromptPage = () => {
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [submitErrors, setSubmitErrors] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [lightboxItem, setLightboxItem] = useState(null);

  const history = useHistoryStore();

  const handleGenerated = useCallback(
    async (record) => {
      const saved = await history.addItem(record);
      if (saved?.id) {
        setSelectedId(saved.id);
      }
      return saved;
    },
    [history]
  );

  const generator = useImageGenerator({ onGenerated: handleGenerated });

  const validation = useMemo(() => validateInputs(formData), [formData]);
  const suggestedTones = useMemo(
    () => getSuggestedTones(formData.industry),
    [formData.industry]
  );
  const assembledPrompt = useMemo(() => buildPrompt(formData), [formData]);

  const activeImage = useMemo(() => {
    if (selectedId) {
      return history.items.find((item) => item.id === selectedId) || history.items[0] || null;
    }
    return history.items[0] || null;
  }, [history.items, selectedId]);

  const handleFieldChange = useCallback(
    (field, value) => {
      setFormData((prev) => ({ ...prev, [field]: value }));
      if (submitErrors.length > 0) {
        setSubmitErrors([]);
      }
      if (generator.error) {
        generator.clearError();
      }
    },
    [submitErrors.length, generator]
  );

  const handleApplyPreset = useCallback(
    (presetData) => {
      setFormData({ ...presetData });
      setSubmitErrors([]);
      if (generator.error) {
        generator.clearError();
      }
    },
    [generator]
  );

  const handleSubmit = useCallback(async () => {
    const check = validateInputs(formData, { requireName: true });
    if (check.errors.length > 0) {
      setSubmitErrors(check.errors);
      return;
    }
    setSubmitErrors([]);
    await generator.generate({ formData, prompt: assembledPrompt });
  }, [formData, assembledPrompt, generator]);

  const handleDownload = useCallback((item) => {
    if (!item) return;
    downloadImageAsset({
      blob: item.blob,
      url: item.url,
      productName: item.formData?.productName,
    });
  }, []);

  const handleRemix = useCallback(
    (item) => {
      if (!item?.formData) return;
      setFormData({ ...item.formData });
      setSelectedId(item.id);
      setSubmitErrors([]);
      if (generator.error) {
        generator.clearError();
      }
    },
    [generator]
  );

  const handleDelete = useCallback(
    async (id) => {
      await history.removeItem(id);
      if (selectedId === id) {
        setSelectedId(null);
      }
      if (lightboxItem?.id === id) {
        setLightboxItem(null);
      }
    },
    [history, selectedId, lightboxItem]
  );

  const handleClearHistory = useCallback(async () => {
    await history.clearHistory();
    setSelectedId(null);
    setLightboxItem(null);
  }, [history]);

  return (
    <div className="relative min-h-screen bg-[#09090d] text-[#f4f4f7]">
      <AmbientBackdrop variant="studio" />
      <Navbar />

      <main className="relative z-10 mx-auto max-w-[1440px] px-4 py-6 sm:px-6 sm:py-8">
        <header className="mb-6 flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Hero Visual Studio
            </h1>
            <p className="mt-1 text-sm text-[#9898a6]">
              Configure your product context and visual direction with 5-layer prompt guardrails.
            </p>
          </div>
          <span className="font-mono-tabular text-xs text-[#8d8d9e]">
            SDXL · 1024px+ output
          </span>
        </header>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[400px_1fr] lg:items-start">
          <aside className="lg:sticky lg:top-20">
            <PromptControls
              formData={formData}
              onChange={handleFieldChange}
              onApplyPreset={handleApplyPreset}
              prompt={assembledPrompt}
              errors={submitErrors.length > 0 ? submitErrors : validation.errors}
              warnings={validation.warnings}
              suggestedTones={suggestedTones}
              isLoading={generator.isLoading}
              onSubmit={handleSubmit}
              onCancel={generator.cancel}
            />
          </aside>

          <div className="min-w-0 space-y-8">
            <GenerationStage
              activeImage={activeImage}
              aspectRatio={formData.aspectRatio}
              isLoading={generator.isLoading}
              stageLabel={generator.stageLabel}
              elapsedMs={generator.elapsedMs}
              error={generator.error}
              onRetry={handleSubmit}
              onDownload={handleDownload}
              onOpenLightbox={setLightboxItem}
              onCancel={generator.cancel}
            />

            <HistoryGallery
              items={history.items}
              activeId={activeImage?.id}
              storageMode={history.storageMode}
              onSelect={(item) => setSelectedId(item.id)}
              onRemix={handleRemix}
              onDownload={handleDownload}
              onDelete={handleDelete}
              onClear={handleClearHistory}
              onOpenLightbox={setLightboxItem}
            />
          </div>
        </div>
      </main>

      {lightboxItem && (
        <Suspense fallback={null}>
          <ImageLightbox
            item={lightboxItem}
            onClose={() => setLightboxItem(null)}
            onDownload={handleDownload}
            onRemix={handleRemix}
          />
        </Suspense>
      )}
    </div>
  );
};

export default PromptPage;
