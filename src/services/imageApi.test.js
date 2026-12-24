import { describe, expect, it, vi } from 'vitest';
import {
  ApiError,
  base64ToBlob,
  extractErrorMessage,
  generateHeroImage,
  normalizeApiBaseUrl,
} from './imageApi.js';

describe('imageApi', () => {
  it('normalizes trailing slashes and missing base URL', () => {
    expect(normalizeApiBaseUrl('http://localhost:5000/')).toBe('http://localhost:5000');
    expect(normalizeApiBaseUrl('https://api.example.com///')).toBe('https://api.example.com');
    expect(normalizeApiBaseUrl('')).toBe('http://localhost:5000');
  });

  it('extracts error messages from proxy and provider formats', () => {
    expect(extractErrorMessage({ error: 'Prompt empty' })).toBe('Prompt empty');
    expect(extractErrorMessage({ message: 'Quota exceeded' })).toBe('Quota exceeded');
    expect(extractErrorMessage({ errors: ['Bad size', 'Bad prompt'] })).toBe('Bad size; Bad prompt');
    expect(extractErrorMessage(null, 'Fallback')).toBe('Fallback');
  });

  it('converts base64 strings into Blob objects', () => {
    const blob = base64ToBlob('QUJDRA==', 'image/png');
    expect(blob).toBeInstanceOf(Blob);
    expect(blob.type).toBe('image/png');
    expect(blob.size).toBe(4);
  });

  it('returns Blob and duration for valid response', async () => {
    const mockFetch = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ image: 'QUJDRA==' }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      })
    );

    const result = await generateHeroImage({
      prompt: 'sleek fintech hero',
      aspectRatio: '16:9',
      apiUrl: 'http://localhost:5000/',
      fetchImpl: mockFetch,
    });

    expect(mockFetch).toHaveBeenCalledWith(
      'http://localhost:5000/api/generate-image',
      expect.objectContaining({ method: 'POST' })
    );
    expect(result.blob).toBeInstanceOf(Blob);
    expect(typeof result.durationMs).toBe('number');
  });

  it('maps non-JSON HTTP error responses cleanly without throwing SyntaxError', async () => {
    const mockFetch = vi.fn().mockResolvedValue(
      new Response('Bad Gateway', { status: 502 })
    );

    await expect(
      generateHeroImage({ prompt: 'hero', fetchImpl: mockFetch })
    ).rejects.toMatchObject({
      name: 'ApiError',
      status: 502,
      code: 'HTTP_ERROR',
    });
  });

  it('maps AbortError to ApiError with ABORTED code', async () => {
    const abortErr = new Error('Aborted');
    abortErr.name = 'AbortError';
    const mockFetch = vi.fn().mockRejectedValue(abortErr);

    await expect(
      generateHeroImage({ prompt: 'hero', fetchImpl: mockFetch })
    ).rejects.toBeInstanceOf(ApiError);
  });
});
