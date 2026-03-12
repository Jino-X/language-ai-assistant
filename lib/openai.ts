import OpenAI from 'openai'
import { SUPPORTED_LANGUAGES, SupportedLanguage } from './types'

// This file should ONLY be imported in API routes (server-side)
// Never import this in client components!

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY!,
})

export async function detectLanguage(text: string): Promise<SupportedLanguage> {
  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        {
          role: 'system',
          content: 'You are a language detection system. Respond with only the ISO 639-1 language code (te for Telugu, ta for Tamil, hi for Hindi, en for English). If unsure, respond with "en".'
        },
        {
          role: 'user',
          content: `Detect the language of this text: "${text}"`
        }
      ],
      max_tokens: 10,
      temperature: 0
    })

    const detectedLang = response.choices[0]?.message?.content?.trim().toLowerCase()

    if (detectedLang && detectedLang in SUPPORTED_LANGUAGES) {
      return detectedLang as SupportedLanguage
    }

    return 'en' // Default to English
  } catch (error) {
    console.error('Language detection error:', error)
    return 'en'
  }
}

export async function translateText(
  text: string,
  targetLanguage: SupportedLanguage,
  sourceLanguage?: SupportedLanguage
): Promise<string> {
  try {
    const sourceLang = sourceLanguage || await detectLanguage(text)
    const targetLangName = SUPPORTED_LANGUAGES[targetLanguage].name
    const sourceLangName = SUPPORTED_LANGUAGES[sourceLang].name

    if (sourceLang === targetLanguage) {
      return text
    }

    const response = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: [
        {
          role: 'system',
          content: `You are a professional translator specializing in Indian languages. Translate the given text from ${sourceLangName} to ${targetLangName}. Maintain the original meaning, tone, and cultural context. For technical terms, provide appropriate equivalents or keep the original term if no good translation exists.`
        },
        {
          role: 'user',
          content: text
        }
      ],
      temperature: 0.3
    })

    return response.choices[0]?.message?.content || text
  } catch (error) {
    console.error('Translation error:', error)
    throw new Error('Translation failed')
  }
}

export async function generateResponse(
  message: string,
  language: SupportedLanguage,
  context?: string
): Promise<string> {
  try {
    const languageName = SUPPORTED_LANGUAGES[language].name

    const systemPrompt = `You are a helpful AI assistant that specializes in Indian languages and culture. You are fluent in Telugu, Tamil, Hindi, and English. 

Key guidelines:
- Respond in ${languageName} language
- Be culturally sensitive and aware of Indian context
- For government form assistance, provide accurate and helpful guidance
- Use simple, clear language that's easy to understand
- Be respectful and professional
- If asked about technical topics, explain them in accessible terms

${context ? `Additional context: ${context}` : ''}`

    const response = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: [
        {
          role: 'system',
          content: systemPrompt
        },
        {
          role: 'user',
          content: message
        }
      ],
      temperature: 0.7,
      max_tokens: 1000
    })

    return response.choices[0]?.message?.content || 'Sorry, I could not generate a response.'
  } catch (error) {
    console.error('Response generation error:', error)
    throw new Error('Failed to generate response')
  }
}

export async function generateGovernmentFormHelp(
  formType: string,
  query: string,
  language: SupportedLanguage
): Promise<string> {
  try {
    const languageName = SUPPORTED_LANGUAGES[language].name

    const systemPrompt = `You are an expert assistant for Indian government forms and procedures. You help people understand and fill out government forms correctly.

Guidelines:
- Respond in ${languageName} language
- Provide step-by-step guidance
- Mention required documents
- Explain common mistakes to avoid
- Be accurate about government procedures
- If unsure about specific details, advise consulting official sources
- Use simple, clear language

Form type: ${formType}`

    const response = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: [
        {
          role: 'system',
          content: systemPrompt
        },
        {
          role: 'user',
          content: query
        }
      ],
      temperature: 0.3,
      max_tokens: 1200
    })

    return response.choices[0]?.message?.content || 'Sorry, I could not provide form assistance.'
  } catch (error) {
    console.error('Government form help error:', error)
    throw new Error('Failed to generate form assistance')
  }
}
