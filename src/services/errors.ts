export type WeatherErrorCode = 'NOT_FOUND' | 'UNAUTHORIZED' | 'RATE_LIMIT' | 'NETWORK' | 'MISSING_KEY' | 'UNKNOWN';

export class WeatherApiError extends Error {
  constructor(public readonly code: WeatherErrorCode, message: string) {
    super(message);
    this.name = 'WeatherApiError';
  }
}

const MESSAGES: Record<WeatherErrorCode, string> = {
  NOT_FOUND: 'City not found. Check the spelling and try again.',
  UNAUTHORIZED: 'The weather service rejected the API key. Check VITE_OPENWEATHER_API_KEY.',
  RATE_LIMIT: 'Too many requests. Please wait a moment and try again.',
  NETWORK: 'Network error. Check your connection and try again.',
  MISSING_KEY: 'No API key configured. Add VITE_OPENWEATHER_API_KEY to your .env file.',
  UNKNOWN: 'Something went wrong while fetching the weather.',
};

export const errorFor = (code: WeatherErrorCode): WeatherApiError => new WeatherApiError(code, MESSAGES[code]);

export const errorFromStatus = (status: number): WeatherApiError => {
  if (status === 404) return errorFor('NOT_FOUND');
  if (status === 401) return errorFor('UNAUTHORIZED');
  if (status === 429) return errorFor('RATE_LIMIT');
  return errorFor('UNKNOWN');
};

export const toUserMessage = (err: unknown): string =>
  err instanceof WeatherApiError ? err.message : MESSAGES.UNKNOWN;
