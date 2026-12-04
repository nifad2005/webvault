export const WEBSITE_CATEGORIES = [
  'Web App',
  'Portfolio',
  'Tool',
  'E-Commerce',
  'Blog',
  'Experiment',
] as const;

export type WebsiteCategory = (typeof WEBSITE_CATEGORIES)[number];

export const WEBSITE_VISIBILITIES = ['public', 'private'] as const;
export type WebsiteVisibility = (typeof WEBSITE_VISIBILITIES)[number];

// Synchronized verbatim with firebase-blueprint.json and firestore.rules
export const WEBSITE_CONSTRAINTS = {
  nameMin: 1,
  nameMax: 100,
  urlMin: 8,
  urlMax: 500,
  urlPattern: /^https?:\/\/[a-zA-Z0-9.-]+(:[0-9]+)?([/?#][^\s]*)?$/,
  descriptionMin: 1,
  descriptionMax: 600,
  categoryMax: 30,
  visibilityMax: 10,
  idMax: 128,
  idPattern: /^[a-zA-Z0-9_-]+$/,
} as const;

export interface WebsiteInput {
  name: string;
  url: string;
  description: string;
  category: WebsiteCategory;
  visibility: WebsiteVisibility;
}

export interface ValidationResult {
  valid: boolean;
  errors: Partial<Record<keyof WebsiteInput, string>>;
  sanitized?: WebsiteInput;
}

export function normalizeWebsiteUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }
  if (/^[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/.test(trimmed) || /^localhost(:[0-9]+)?/i.test(trimmed)) {
    return `https://${trimmed}`;
  }
  return trimmed;
}

export function validateWebsiteInput(input: WebsiteInput): ValidationResult {
  const errors: Partial<Record<keyof WebsiteInput, string>> = {};

  const name = input.name.trim();
  const url = normalizeWebsiteUrl(input.url);
  const description = input.description.trim();
  const category = WEBSITE_CATEGORIES.includes(input.category) ? input.category : 'Web App';
  const visibility = WEBSITE_VISIBILITIES.includes(input.visibility) ? input.visibility : 'public';

  if (name.length < WEBSITE_CONSTRAINTS.nameMin || name.length > WEBSITE_CONSTRAINTS.nameMax) {
    errors.name = `ওয়েবসাইটের নাম ১ থেকে ${WEBSITE_CONSTRAINTS.nameMax} অক্ষরের মধ্যে হতে হবে।`;
  }

  if (
    url.length < WEBSITE_CONSTRAINTS.urlMin ||
    url.length > WEBSITE_CONSTRAINTS.urlMax ||
    !WEBSITE_CONSTRAINTS.urlPattern.test(url)
  ) {
    errors.url = 'সঠিক HTTP বা HTTPS লিংক দিন (যেমন: https://example.com)।';
  }

  if (
    description.length < WEBSITE_CONSTRAINTS.descriptionMin ||
    description.length > WEBSITE_CONSTRAINTS.descriptionMax
  ) {
    errors.description = `বিবরণ ১ থেকে ${WEBSITE_CONSTRAINTS.descriptionMax} অক্ষরের মধ্যে হতে হবে।`;
  }

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    errors: {},
    sanitized: {
      name: name.slice(0, WEBSITE_CONSTRAINTS.nameMax),
      url: url.slice(0, WEBSITE_CONSTRAINTS.urlMax),
      description: description.slice(0, WEBSITE_CONSTRAINTS.descriptionMax),
      category,
      visibility,
    },
  };
}

export function extractHostname(url: string): string {
  try {
    const parsed = new URL(url);
    return parsed.hostname.replace(/^www\./i, '');
  } catch {
    return url;
  }
}

export function generateWebsiteId(): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `site_${Date.now()}_${rand}`;
}
