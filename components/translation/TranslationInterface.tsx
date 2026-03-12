'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { useAuth } from '@/contexts/AuthContext'
import { SUPPORTED_LANGUAGES, SupportedLanguage } from '@/lib/types'
import { supabase } from '@/lib/supabase'
import { toast } from 'sonner'
import { ArrowRight, Copy, FileText, Loader2, RotateCcw } from 'lucide-react'

export default function TranslationInterface() {
  const { user } = useAuth()
  const [sourceText, setSourceText] = useState('')
  const [translatedText, setTranslatedText] = useState('')
  const [sourceLanguage, setSourceLanguage] = useState<SupportedLanguage>('en')
  const [targetLanguage, setTargetLanguage] = useState<SupportedLanguage>('hi')
  const [loading, setLoading] = useState(false)
  const [detectedLanguage, setDetectedLanguage] = useState<SupportedLanguage | null>(null)

  const handleTranslate = async () => {
    if (!sourceText.trim() || loading) return

    setLoading(true)
    try {
      // Translate text via API
      const apiResponse = await fetch('/api/translate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          text: sourceText,
          targetLanguage: targetLanguage,
          sourceLanguage: sourceLanguage === 'en' ? undefined : sourceLanguage
        })
      })

      if (!apiResponse.ok) {
        throw new Error('Translation failed')
      }

      const data = await apiResponse.json()
      const result = data.translatedText
      const detectedSourceLanguage = data.detectedSourceLanguage

      if (sourceLanguage === 'en' && detectedSourceLanguage) {
        setDetectedLanguage(detectedSourceLanguage)
      }
      
      setTranslatedText(result)

      // Save translation to database
      if (user) {
        await supabase.from('translations').insert({
          user_id: user.id,
          original_text: sourceText,
          translated_text: result,
          source_language: detectedSourceLanguage || sourceLanguage,
          target_language: targetLanguage
        })
      }

      toast.success('Translation completed!')
    } catch (error) {
      console.error('Translation error:', error)
      toast.error('Translation failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleSwapLanguages = () => {
    if (sourceLanguage !== 'en' && targetLanguage !== 'en') {
      setSourceLanguage(targetLanguage)
      setTargetLanguage(sourceLanguage)
      setSourceText(translatedText)
      setTranslatedText(sourceText)
    }
  }

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      toast.success('Copied to clipboard!')
    } catch (error) {
      toast.error('Failed to copy text')
    }
  }

  return (
    <div className="h-full">
      <Card className="h-full">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <FileText className="h-5 w-5" />
            <span>Document Translation</span>
          </CardTitle>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Language Selection */}
          <div className="flex items-center space-x-4">
            <div className="flex-1">
              <label className="text-sm font-medium text-gray-700 mb-2 block">
                From
              </label>
              <Select 
                value={sourceLanguage} 
                onValueChange={(value) => value && setSourceLanguage(value as SupportedLanguage)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(SUPPORTED_LANGUAGES).map(([code, lang]) => (
                    <SelectItem key={code} value={code}>
                      {lang.nativeName} ({lang.name})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {detectedLanguage && detectedLanguage !== sourceLanguage && (
                <Badge variant="secondary" className="mt-2 text-xs">
                  Detected: {SUPPORTED_LANGUAGES[detectedLanguage].nativeName}
                </Badge>
              )}
            </div>

            <div className="flex flex-col items-center justify-end pb-2">
              <Button
                variant="ghost"
                size="icon"
                onClick={handleSwapLanguages}
                disabled={sourceLanguage === 'en' || targetLanguage === 'en'}
                className="rounded-full"
              >
                <RotateCcw className="h-4 w-4" />
              </Button>
            </div>

            <div className="flex-1">
              <label className="text-sm font-medium text-gray-700 mb-2 block">
                To
              </label>
              <Select 
                value={targetLanguage} 
                onValueChange={(value) => value && setTargetLanguage(value as SupportedLanguage)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(SUPPORTED_LANGUAGES).map(([code, lang]) => (
                    <SelectItem key={code} value={code}>
                      {lang.nativeName} ({lang.name})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Translation Area */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Source Text */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium text-gray-700">
                  Original Text
                </label>
                <Badge variant="outline" className="text-xs">
                  {SUPPORTED_LANGUAGES[sourceLanguage].nativeName}
                </Badge>
              </div>
              <Textarea
                value={sourceText}
                onChange={(e) => setSourceText(e.target.value)}
                placeholder={`Enter text in ${SUPPORTED_LANGUAGES[sourceLanguage].name}...`}
                className="min-h-[200px] resize-none"
                disabled={loading}
              />
              <div className="flex justify-between items-center text-xs text-gray-500">
                <span>{sourceText.length} characters</span>
                {sourceText && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => copyToClipboard(sourceText)}
                    className="h-6 px-2"
                  >
                    <Copy className="h-3 w-3 mr-1" />
                    Copy
                  </Button>
                )}
              </div>
            </div>

            {/* Translated Text */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium text-gray-700">
                  Translated Text
                </label>
                <Badge variant="outline" className="text-xs">
                  {SUPPORTED_LANGUAGES[targetLanguage].nativeName}
                </Badge>
              </div>
              <div className="relative">
                <Textarea
                  value={translatedText}
                  readOnly
                  placeholder={`Translation will appear in ${SUPPORTED_LANGUAGES[targetLanguage].name}...`}
                  className="min-h-[200px] resize-none bg-gray-50"
                />
                {loading && (
                  <div className="absolute inset-0 flex items-center justify-center bg-gray-50 bg-opacity-75">
                    <div className="flex items-center space-x-2">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span className="text-sm text-gray-600">Translating...</span>
                    </div>
                  </div>
                )}
              </div>
              <div className="flex justify-between items-center text-xs text-gray-500">
                <span>{translatedText.length} characters</span>
                {translatedText && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => copyToClipboard(translatedText)}
                    className="h-6 px-2"
                  >
                    <Copy className="h-3 w-3 mr-1" />
                    Copy
                  </Button>
                )}
              </div>
            </div>
          </div>

          {/* Translate Button */}
          <div className="flex justify-center">
            <Button
              onClick={handleTranslate}
              disabled={!sourceText.trim() || loading || sourceLanguage === targetLanguage}
              size="lg"
              className="px-8"
            >
              {loading ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <ArrowRight className="mr-2 h-4 w-4" />
              )}
              Translate
            </Button>
          </div>

          {/* Quick Examples */}
          <Separator />
          <div>
            <h3 className="text-sm font-medium text-gray-700 mb-3">Quick Examples</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {[
                { text: "Hello, how are you?", lang: "en" },
                { text: "नमस्ते, आप कैसे हैं?", lang: "hi" },
                { text: "வணக்கம், நீங்கள் எப்படி இருக்கிறீர்கள்?", lang: "ta" },
                { text: "హలో, మీరు ఎలా ఉన్నారు?", lang: "te" }
              ].map((example, index) => (
                <motion.div
                  key={index}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Card 
                    className="cursor-pointer hover:shadow-md transition-shadow p-3"
                    onClick={() => setSourceText(example.text)}
                  >
                    <p className="text-sm">{example.text}</p>
                    <Badge variant="secondary" className="mt-1 text-xs">
                      {SUPPORTED_LANGUAGES[example.lang as SupportedLanguage].nativeName}
                    </Badge>
                  </Card>
                </motion.div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
