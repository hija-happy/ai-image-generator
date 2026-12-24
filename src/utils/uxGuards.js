// UX Guards and shared studio option definitions

export const PRODUCT_CATEGORIES = [
  "SaaS",
  "Mobile App",
  "Developer Tool",
  "AI Product",
];

export const INDUSTRIES = [
  "Fintech",
  "Health",
  "Education",
  "E-commerce",
  "Developer / Tech",
  "Marketing",
];

export const TONES = [
  { value: "Clean & minimal", label: "Clean & minimal" },
  { value: "Modern & futuristic", label: "Modern & futuristic" },
  { value: "Friendly & playful", label: "Friendly, playful & product focused" },
  { value: "Professional & serious", label: "Professional & serious" },
];

export const VISUAL_STYLES = [
  "Minimalist photography",
  "Corporate photography",
  "Creative photography",
  "Lifestyle photography",
  "Abstract photography",
  "Product photography",
];

export const BACKGROUNDS = ["Light", "Dark", "Soft gradient"];

export const ASPECT_RATIOS = [
  { value: "16:9", label: "16:9", hint: "Hero banner", dimensions: "1536 × 640" },
  { value: "4:3", label: "4:3", hint: "Balanced card", dimensions: "1344 × 768" },
  { value: "1:1", label: "1:1", hint: "Square showcase", dimensions: "1024 × 1024" },
];

export const PROMPT_PRESETS = [
  {
    id: "fintech-saas",
    label: "Fintech SaaS",
    data: {
      productName: "VaultFlow",
      productCategory: "SaaS",
      industry: "Fintech",
      tone: "Clean & minimal",
      visualStyle: "Minimalist photography",
      background: "Dark",
      aspectRatio: "16:9",
    },
  },
  {
    id: "ai-devtool",
    label: "AI DevTool",
    data: {
      productName: "TracePilot",
      productCategory: "Developer Tool",
      industry: "Developer / Tech",
      tone: "Modern & futuristic",
      visualStyle: "Abstract photography",
      background: "Dark",
      aspectRatio: "16:9",
    },
  },
  {
    id: "health-app",
    label: "Health App",
    data: {
      productName: "CalmPulse",
      productCategory: "Mobile App",
      industry: "Health",
      tone: "Clean & minimal",
      visualStyle: "Lifestyle photography",
      background: "Light",
      aspectRatio: "4:3",
    },
  },
  {
    id: "ecommerce-launch",
    label: "E-commerce",
    data: {
      productName: "LoomCart",
      productCategory: "AI Product",
      industry: "E-commerce",
      tone: "Friendly & playful",
      visualStyle: "Product photography",
      background: "Soft gradient",
      aspectRatio: "1:1",
    },
  },
];

// Guard #1: Hardware product detection
const blockedKeywords = [
  "iphone",
  "samsung",
  "macbook",
  "ipad",
  "pixel",
  "oneplus",
  "android",
  "windows",
  "xbox",
  "playstation",
];

export function isHardwareProduct(name) {
  if (!name || typeof name !== "string") return false;
  const lower = name.toLowerCase();
  return blockedKeywords.some((word) => lower.includes(word));
}

// Guard #2: Industry x Tone compatibility
const toneCompatibility = {
  Fintech: ["Clean & minimal", "Professional & serious", "Modern & futuristic"],
  Health: ["Clean & minimal", "Professional & serious"],
  Education: ["Friendly & playful", "Clean & minimal"],
  "E-commerce": ["Friendly & playful", "Modern & futuristic", "Clean & minimal"],
  "Developer / Tech": ["Clean & minimal", "Modern & futuristic"],
  Marketing: ["Friendly & playful", "Modern & futuristic"],
};

export function isToneRecommended(industry, tone) {
  return Boolean(toneCompatibility[industry]?.includes(tone));
}

export function getSuggestedTones(industry) {
  return toneCompatibility[industry] || ["Clean & minimal"];
}

// Guard #3: Style x Background auto-adjustment aligned with active visualStyle options
export function normalizeBackground(style, background) {
  if (background === "Dark") {
    if (style === "Abstract photography" || style === "Abstract shapes") {
      return "Dark with subtle rim-light highlights";
    }
    if (style === "Product photography" || style === "3D illustration") {
      return "Dark with soft studio gradient lighting";
    }
    if (style === "Minimalist photography") {
      return "Deep matte dark with soft directional light";
    }
  }
  return background;
}

// Guard #4: Product name sanitization for prompt
export function sanitizeProductName(productCategory, productName) {
  if (!productName || typeof productName !== "string") return "";
  if (productCategory === "SaaS" || productCategory === "AI Product") {
    const pattern = new RegExp(`\\b(${blockedKeywords.join("|")})\\b`, "gi");
    return productName.replace(pattern, "").replace(/\s{2,}/g, " ").trim();
  }
  return productName.trim();
}

// Validation function for real-time warnings and submission errors
export function validateInputs(inputs, { requireName = false } = {}) {
  const errors = [];
  const warnings = [];
  const name = inputs?.productName?.trim() || "";

  if (requireName && !name) {
    errors.push("Please enter a product name to tailor your hero visual.");
  }

  // Check SaaS / AI Product vs hardware conflict
  if (
    name &&
    (inputs.productCategory === "SaaS" || inputs.productCategory === "AI Product") &&
    isHardwareProduct(name)
  ) {
    errors.push("SaaS and AI products should use fictional or software-style names.");
  }

  // Check tone compatibility
  if (inputs?.industry && inputs?.tone && !isToneRecommended(inputs.industry, inputs.tone)) {
    const suggested = getSuggestedTones(inputs.industry).join(", ");
    warnings.push(
      `"${inputs.tone}" is uncommon for ${inputs.industry}. Consider: ${suggested}`
    );
  }

  return { errors, warnings };
}
