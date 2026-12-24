import { useCallback, useEffect, useRef, useState } from 'react';
import { ApiError, generateHeroImage } from '../services/imageApi.js';

const STAGE_MESSAGES = [
  'Validating prompt layers...',
  'Synthesizing composition...',
  'Rendering studio lighting...',
  'Finalizing hero visual...',
];

/**
 * State machine hook managing image generation lifecycle, cancellation,
 * staged progress messaging, and recoverable error reporting.
 */
export function useImageGenerator({ onGenerated } = {}) {
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState(null);
  const [stageIndex, setStageIndex] = useState(0);
  const [elapsedMs, setElapsedMs] = useState(0);
  const abortRef = useRef(null);
  const stageTimerRef = useRef(null);
  const elapsedTimerRef = useRef(null);

  const clearTimers = useCallback(() => {
    if (stageTimerRef.current) {
      clearInterval(stageTimerRef.current);
      stageTimerRef.current = null;
    }
    if (elapsedTimerRef.current) {
      clearInterval(elapsedTimerRef.current);
      elapsedTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      clearTimers();
      abortRef.current?.abort();
    };
  }, [clearTimers]);

  const cancel = useCallback(() => {
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
    clearTimers();
    setStatus('idle');
    setError(null);
    setStageIndex(0);
  }, [clearTimers]);

  const generate = useCallback(
    async ({ formData, prompt }) => {
      if (abortRef.current) {
        abortRef.current.abort();
      }
      clearTimers();

      const controller = new AbortController();
      abortRef.current = controller;

      const started = Date.now();
      setStatus('loading');
      setError(null);
      setStageIndex(0);
      setElapsedMs(0);

      stageTimerRef.current = setInterval(() => {
        setStageIndex((prev) => Math.min(prev + 1, STAGE_MESSAGES.length - 1));
      }, 2800);

      elapsedTimerRef.current = setInterval(() => {
        setElapsedMs(Date.now() - started);
      }, 250);

      try {
        const result = await generateHeroImage({
          prompt,
          aspectRatio: formData.aspectRatio || '16:9',
          signal: controller.signal,
        });

        clearTimers();
        abortRef.current = null;
        setElapsedMs(result.durationMs);
        setStatus('success');

        if (onGenerated) {
          return await onGenerated({
            formData,
            prompt,
            aspectRatio: formData.aspectRatio || '16:9',
            durationMs: result.durationMs,
            blob: result.blob,
          });
        }
        return result;
      } catch (err) {
        clearTimers();
        abortRef.current = null;

        if (err instanceof ApiError && err.code === 'ABORTED') {
          setStatus('idle');
          return null;
        }

        const formatted = {
          message: err?.message || 'Unexpected error while generating image.',
          code: err?.code || 'UNKNOWN_ERROR',
          retryable: err?.retryable ?? true,
        };
        setError(formatted);
        setStatus('error');
        return null;
      }
    },
    [clearTimers, onGenerated]
  );

  const clearError = useCallback(() => {
    setError(null);
    setStatus((prev) => (prev === 'error' ? 'idle' : prev));
  }, []);

  return {
    status,
    isLoading: status === 'loading',
    error,
    elapsedMs,
    stageLabel: STAGE_MESSAGES[stageIndex],
    generate,
    cancel,
    clearError,
  };
}
