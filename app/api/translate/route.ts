import { NextRequest, NextResponse } from 'next/server'
import { translateText, detectLanguage } from '@/lib/openai'
import { SupportedLanguage } from '@/lib/types'

export async function POST(request: NextRequest) {
  try {
    const { text, targetLanguage, sourceLanguage } = await request.json()

    if (!text || typeof text !== 'string') {
      return NextResponse.json(
        { error: 'Text is required' },
        { status: 400 }
      )
    }

    if (!targetLanguage || typeof targetLanguage !== 'string') {
      return NextResponse.json(
        { error: 'Target language is required' },
        { status: 400 }
      )
    }

    // Use provided source language or detect it
    const sourceLang: SupportedLanguage = sourceLanguage || await detectLanguage(text)

    const translatedText = await translateText(text, targetLanguage as SupportedLanguage, sourceLang)

    return NextResponse.json({
      translatedText,
      detectedSourceLanguage: sourceLang,
      targetLanguage
    })
  } catch (error) {
    console.error('Translation API error:', error)
    return NextResponse.json(
      { error: 'Failed to translate text' },
      { status: 500 }
    )
  }
}
