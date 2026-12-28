import { describe, expect, it } from 'vitest';
import { buildPrompt, MAX_PROMPT_LENGTH } from './promptBuilder.js';

describe('promptBuilder', () => {
  it('assembles all 5 layers with sanitized product name and normalized background', () => {
    const prompt = buildPrompt({
      productName: 'VaultFlow iPhone',
      productCategory: 'SaaS',
      industry: 'Fintech',
      tone: 'Clean & minimal',
      visualStyle: 'Abstract photography',
      background: 'Dark',
      aspectRatio: '16:9',
    });

    expect(prompt).toContain('VaultFlow');
    expect(prompt).not.toContain('iPhone');
    expect(prompt).toContain('Dark with subtle rim-light highlights');
    expect(prompt).toContain('Avoid: human faces, hands');
    expect(prompt.length).toBeGreaterThan(200);
    expect(prompt.length).toBeLessThanOrEqual(MAX_PROMPT_LENGTH);
  });

  it('uses safe defaults when called without inputs', () => {
    const prompt = buildPrompt();
    expect(prompt).toContain('SaaS');
    expect(prompt).toContain('Fintech');
  });
});
