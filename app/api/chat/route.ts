import { NextRequest, NextResponse } from 'next/server'
import { generateResponse, detectLanguage } from '@/lib/openai'
import { SupportedLanguage } from '@/lib/types'

export async function POST(request: NextRequest) {
  try {
    const { message, language, context } = await request.json()

    if (!message || typeof message !== 'string') {
      return NextResponse.json(
        { error: 'Message is required' },
        { status: 400 }
      )
    }

    // Use provided language or detect it
    const targetLanguage: SupportedLanguage = language || await detectLanguage(message)

    const response = await generateResponse(message, targetLanguage, context)

    return NextResponse.json({
      response,
      detectedLanguage: targetLanguage
    })
  } catch (error) {
    console.error('Chat API error:', error)
    return NextResponse.json(
      { error: 'Failed to generate response' },
      { status: 500 }
    )
  }
}
