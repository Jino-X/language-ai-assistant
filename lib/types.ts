// Shared types for the application - safe for client-side use

export const SUPPORTED_LANGUAGES = {
  'te': { name: 'Telugu', nativeName: 'తెలుగు' },
  'ta': { name: 'Tamil', nativeName: 'தமிழ்' },
  'hi': { name: 'Hindi', nativeName: 'हिन्दी' },
  'en': { name: 'English', nativeName: 'English' },
} as const

export type SupportedLanguage = keyof typeof SUPPORTED_LANGUAGES
