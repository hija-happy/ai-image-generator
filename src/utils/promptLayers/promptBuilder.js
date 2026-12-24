// Prompt Builder - Assembles all 5 prompt layers
import { compositionLayer } from './compositionLayer.js';
import { negativePromptLayer } from './negativePromptLayer.js';
import { productContextLayer } from './productContextLayer.js';
import { systemStyleLayer } from './systemStyleLayer.js';
import { visualDirectionLayer } from './visualDirectionLayer.js';

export const MAX_PROMPT_LENGTH = 2000;

const DEFAULT_INPUTS = {
  productName: '',
  productCategory: 'SaaS',
  industry: 'Fintech',
  tone: 'Clean & minimal',
  visualStyle: 'Minimalist photography',
  background: 'Light',
  aspectRatio: '16:9',
};

export const buildPrompt = (inputs) => {
  const safeInputs = {
    ...DEFAULT_INPUTS,
    ...(inputs || {}),
  };

  const layers = [
    systemStyleLayer(),
    productContextLayer(safeInputs),
    visualDirectionLayer(safeInputs),
    compositionLayer(),
    negativePromptLayer(),
  ];

  const validLayers = layers.filter(
    (layer) => typeof layer === 'string' && layer.trim().length > 0
  );

  if (validLayers.length === 0) {
    return 'Professional product photography with clean composition.';
  }

  return validLayers.join('\n\n').trim();
};
