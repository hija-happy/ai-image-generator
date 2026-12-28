import { describe, expect, it } from 'vitest';
import {
  getSuggestedTones,
  isHardwareProduct,
  isToneRecommended,
  normalizeBackground,
  sanitizeProductName,
  validateInputs,
} from './uxGuards.js';

describe('uxGuards', () => {
  it('detects blocked hardware product names case-insensitively', () => {
    expect(isHardwareProduct('iPhone 16 Pro')).toBe(true);
    expect(isHardwareProduct('MacBook Air clone')).toBe(true);
    expect(isHardwareProduct('VaultFlow')).toBe(false);
  });

  it('validates tone compatibility and provides suggestions', () => {
    expect(isToneRecommended('Fintech', 'Clean & minimal')).toBe(true);
    expect(isToneRecommended('Fintech', 'Friendly & playful')).toBe(false);
    expect(getSuggestedTones('Health')).toEqual([
      'Clean & minimal',
      'Professional & serious',
    ]);
  });

  it('normalizes dark backgrounds for active photography styles', () => {
    expect(normalizeBackground('Abstract photography', 'Dark')).toBe(
      'Dark with subtle rim-light highlights'
    );
    expect(normalizeBackground('Product photography', 'Dark')).toBe(
      'Dark with soft studio gradient lighting'
    );
    expect(normalizeBackground('Minimalist photography', 'Light')).toBe('Light');
  });

  it('sanitizes hardware terms only for SaaS and AI Product', () => {
    expect(sanitizeProductName('SaaS', 'Smart iPhone Sync')).toBe('Smart Sync');
    expect(sanitizeProductName('Developer Tool', 'Android CLI')).toBe('Android CLI');
  });

  it('returns blocking errors for empty required name and hardware conflict', () => {
    const emptyResult = validateInputs(
      { productName: '  ', productCategory: 'SaaS', industry: 'Fintech', tone: 'Clean & minimal' },
      { requireName: true }
    );
    expect(emptyResult.errors).toHaveLength(1);

    const conflictResult = validateInputs({
      productName: 'iPhone Studio',
      productCategory: 'AI Product',
      industry: 'Fintech',
      tone: 'Friendly & playful',
    });
    expect(conflictResult.errors).toHaveLength(1);
    expect(conflictResult.warnings).toHaveLength(1);
  });
});
