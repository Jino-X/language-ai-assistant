import { NextRequest, NextResponse } from 'next/server'
import { generateGovernmentFormHelp } from '@/lib/openai'
import { SupportedLanguage } from '@/lib/types'

export async function POST(request: NextRequest) {
  try {
    const { formType, query, language } = await request.json()

    if (!formType || typeof formType !== 'string') {
      return NextResponse.json(
        { error: 'Form type is required' },
        { status: 400 }
      )
    }

    if (!query || typeof query !== 'string') {
      return NextResponse.json(
        { error: 'Query is required' },
        { status: 400 }
      )
    }

    if (!language || typeof language !== 'string') {
      return NextResponse.json(
        { error: 'Language is required' },
        { status: 400 }
      )
    }

    const help = await generateGovernmentFormHelp(formType, query, language as SupportedLanguage)

    return NextResponse.json({
      help,
      formType,
      language
    })
  } catch (error) {
    console.error('Forms API error:', error)
    return NextResponse.json(
      { error: 'Failed to generate form assistance' },
      { status: 500 }
    )
  }
}
