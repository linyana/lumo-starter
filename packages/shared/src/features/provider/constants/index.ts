export const PROVIDER_PROTOCOLS = ['chat', 'responses', 'anthropic', 'gemini'] as const;

export const PROVIDER_SLUG_MIN = 3;
export const PROVIDER_SLUG_MAX = 48;

export const PROVIDER_VENDOR_MAX = 64;
export const PROVIDER_BASE_URL_MAX = 512;
export const PROVIDER_API_KEY_MAX = 512;
export const PROVIDER_API_KEY_HINT_MAX = 16;

export const MODEL_ID_MAX = 128;
export const MODEL_NAME_MAX = 80;

export const MODEL_PRICE_MAX = 999_999.999999;
export const MODEL_PRICE_SCALE = 6;
