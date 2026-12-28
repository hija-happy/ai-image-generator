// API client for image generation proxy

const DEFAULT_API_URL = 'http://localhost:5000';

/**
 * Normalize the API base URL to ensure consistent `/api/...` joining.
 * @param {string | undefined} rawUrl
 * @returns {string}
 */
export function normalizeApiBaseUrl(rawUrl) {
  const value = typeof rawUrl === 'string' ? rawUrl.trim() : '';
  if (!value) {
    return DEFAULT_API_URL;
  }
  return value.replace(/\/+$/, '');
}

/**
 * Extract a user-facing error message from proxy or provider payloads.
 * @param {unknown} data
 * @param {string} fallback
 * @returns {string}
 */
export function extractErrorMessage(data, fallback = 'Image generation failed. Please try again.') {
  if (!data || typeof data !== 'object') {
    return fallback;
  }
  if (typeof data.error === 'string' && data.error.trim()) {
    return data.error.trim();
  }
  if (typeof data.message === 'string' && data.message.trim()) {
    return data.message.trim();
  }
  if (Array.isArray(data.errors) && data.errors.length > 0) {
    return data.errors.filter(Boolean).join('; ');
  }
  return fallback;
}

/**
 * Convert a raw base64 string (or data URL) into a binary Blob.
 * @param {string} base64
 * @param {string} mimeType
 * @returns {Blob}
 */
export function base64ToBlob(base64, mimeType = 'image/png') {
  const clean = base64.includes(',') ? base64.split(',')[1] : base64;
  const binary = atob(clean);
  const length = binary.length;
  const bytes = new Uint8Array(length);
  for (let i = 0; i < length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Blob([bytes], { type: mimeType });
}

export class ApiError extends Error {
  constructor(message, { code = 'API_ERROR', status = null, retryable = true } = {}) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
    this.status = status;
    this.retryable = retryable;
  }
}

/**
 * Request a generated hero image from the backend proxy.
 */
export async function generateHeroImage({
  prompt,
  aspectRatio = '16:9',
  apiUrl = import.meta.env.VITE_API_URL,
  signal,
  fetchImpl = fetch,
}) {
  const baseUrl = normalizeApiBaseUrl(apiUrl);
  const startedAt = typeof performance !== 'undefined' ? performance.now() : Date.now();

  let response;
  try {
    response = await fetchImpl(`${baseUrl}/api/generate-image`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt, aspectRatio }),
      signal,
    });
  } catch (err) {
    if (err?.name === 'AbortError') {
      throw new ApiError('Generation cancelled.', { code: 'ABORTED', retryable: true });
    }
    throw new ApiError(
      'Unable to reach the image proxy server. Ensure ai-image-proxy is running and try again.',
      { code: 'NETWORK_ERROR', retryable: true }
    );
  }

  const rawText = await response.text();
  let data = null;
  if (rawText) {
    try {
      data = JSON.parse(rawText);
    } catch {
      data = null;
    }
  }

  if (!response.ok) {
    const message = extractErrorMessage(
      data,
      `Generation failed with status ${response.status}.`
    );
    throw new ApiError(message, {
      code: data?.code || 'HTTP_ERROR',
      status: response.status,
      retryable: response.status >= 500 || response.status === 429,
    });
  }

  const base64 = data?.image;
  if (!base64 || typeof base64 !== 'string') {
    throw new ApiError('Server returned an invalid image payload.', {
      code: 'INVALID_RESPONSE',
      status: response.status,
      retryable: true,
    });
  }

  const endedAt = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const blob = base64ToBlob(base64, 'image/png');

  return {
    blob,
    durationMs: Math.max(0, Math.round(endedAt - startedAt)),
  };
}

/**
 * Trigger a browser download for a generated image Blob or Object URL.
 */
export function downloadImageAsset({ blob, url, productName }) {
  const safeName = (productName || 'hero-visual')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || 'hero-visual';
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  const filename = `${safeName}-${timestamp}.png`;

  const shouldRevoke = !url && Boolean(blob);
  const href = url || (blob ? URL.createObjectURL(blob) : null);
  if (!href) return false;

  const link = document.createElement('a');
  link.href = href;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  if (shouldRevoke) {
    URL.revokeObjectURL(href);
  }
  return true;
}
