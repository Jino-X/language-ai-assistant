'use client'

import { useState, useRef, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { useAuth } from '@/contexts/AuthContext'
import { SUPPORTED_LANGUAGES, SupportedLanguage } from '@/lib/types'
import { toast } from 'sonner'
import { Mic, MicOff, Volume2, VolumeX, Loader2, Play, Square } from 'lucide-react'

export default function VoiceChatInterface() {
  const { user } = useAuth()
  const [isListening, setIsListening] = useState(false)
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [selectedLanguage, setSelectedLanguage] = useState<SupportedLanguage>('en')
  const [transcript, setTranscript] = useState('')
  const [response, setResponse] = useState('')
  const [loading, setLoading] = useState(false)
  const [isSupported, setIsSupported] = useState(false)
  
  const recognitionRef = useRef<SpeechRecognition | null>(null)
  const synthRef = useRef<SpeechSynthesis | null>(null)

  useEffect(() => {
    // Check if browser supports speech recognition and synthesis
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    const speechSynthesis = window.speechSynthesis

    if (SpeechRecognition && speechSynthesis) {
      setIsSupported(true)
      synthRef.current = speechSynthesis

      const recognition = new SpeechRecognition()
      recognition.continuous = false
      recognition.interimResults = false
      recognition.lang = getLanguageCode(selectedLanguage)

      recognition.onstart = () => {
        setIsListening(true)
      }

      recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript
        setTranscript(transcript)
        handleVoiceInput(transcript)
      }

      recognition.onerror = (event) => {
        console.error('Speech recognition error:', event.error)
        setIsListening(false)
        toast.error('Speech recognition failed. Please try again.')
      }

      recognition.onend = () => {
        setIsListening(false)
      }

      recognitionRef.current = recognition
    } else {
      setIsSupported(false)
      toast.error('Voice chat is not supported in this browser')
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.abort()
      }
      if (synthRef.current) {
        synthRef.current.cancel()
      }
    }
  }, [selectedLanguage])

  const getLanguageCode = (lang: SupportedLanguage): string => {
    const langCodes = {
      'en': 'en-US',
      'hi': 'hi-IN',
      'ta': 'ta-IN',
      'te': 'te-IN'
    }
    return langCodes[lang] || 'en-US'
  }

  const handleVoiceInput = async (transcript: string) => {
    if (!transcript.trim()) return

    setLoading(true)
    try {
      // Get AI response via API
      const apiResponse = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: transcript,
          language: selectedLanguage
        })
      })

      if (!apiResponse.ok) {
        throw new Error('Failed to get AI response')
      }

      const data = await apiResponse.json()
      const aiResponse = data.response
      setResponse(aiResponse)
      
      // Automatically speak the response
      speakText(aiResponse)
    } catch (error) {
      console.error('Voice chat error:', error)
      toast.error('Failed to process voice input')
    } finally {
      setLoading(false)
    }
  }

  const startListening = () => {
    if (!isSupported || !recognitionRef.current) {
      toast.error('Voice recognition not supported')
      return
    }

    try {
      recognitionRef.current.lang = getLanguageCode(selectedLanguage)
      recognitionRef.current.start()
      setTranscript('')
      setResponse('')
    } catch (error) {
      console.error('Failed to start listening:', error)
      toast.error('Failed to start voice recognition')
    }
  }

  const stopListening = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop()
    }
  }

  const speakText = (text: string) => {
    if (!synthRef.current || !text.trim()) return

    // Cancel any ongoing speech
    synthRef.current.cancel()

    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = getLanguageCode(selectedLanguage)
    utterance.rate = 0.9
    utterance.pitch = 1

    utterance.onstart = () => {
      setIsSpeaking(true)
    }

    utterance.onend = () => {
      setIsSpeaking(false)
    }

    utterance.onerror = (event) => {
      console.error('Speech synthesis error:', event.error)
      setIsSpeaking(false)
      toast.error('Failed to speak text')
    }

    synthRef.current.speak(utterance)
  }

  const stopSpeaking = () => {
    if (synthRef.current) {
      synthRef.current.cancel()
      setIsSpeaking(false)
    }
  }

  if (!isSupported) {
    return (
      <div className="h-full flex items-center justify-center">
        <Card className="max-w-md">
          <CardContent className="p-6 text-center">
            <MicOff className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Voice Chat Not Supported
            </h3>
            <p className="text-gray-600">
              Your browser doesn't support voice recognition. Please use a modern browser like Chrome or Edge.
            </p>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="h-full">
      <Card className="h-full">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center space-x-2">
              <Mic className="h-5 w-5" />
              <span>Voice Chat</span>
            </CardTitle>
            <Select 
              value={selectedLanguage} 
              onValueChange={(value) => value && setSelectedLanguage(value as SupportedLanguage)}
            >
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(SUPPORTED_LANGUAGES).map(([code, lang]) => (
                  <SelectItem key={code} value={code}>
                    {lang.nativeName}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Voice Controls */}
          <div className="flex justify-center">
            <div className="flex items-center space-x-4">
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Button
                  size="lg"
                  variant={isListening ? "destructive" : "default"}
                  onClick={isListening ? stopListening : startListening}
                  disabled={loading}
                  className="w-16 h-16 rounded-full"
                >
                  {isListening ? (
                    <Square className="h-6 w-6" />
                  ) : (
                    <Mic className="h-6 w-6" />
                  )}
                </Button>
              </motion.div>

              {response && (
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Button
                    size="lg"
                    variant={isSpeaking ? "destructive" : "secondary"}
                    onClick={isSpeaking ? stopSpeaking : () => speakText(response)}
                    className="w-16 h-16 rounded-full"
                  >
                    {isSpeaking ? (
                      <VolumeX className="h-6 w-6" />
                    ) : (
                      <Volume2 className="h-6 w-6" />
                    )}
                  </Button>
                </motion.div>
              )}
            </div>
          </div>

          {/* Status */}
          <div className="text-center">
            {isListening && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex items-center justify-center space-x-2"
              >
                <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse" />
                <span className="text-sm text-gray-600">
                  Listening in {SUPPORTED_LANGUAGES[selectedLanguage].name}...
                </span>
              </motion.div>
            )}

            {loading && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex items-center justify-center space-x-2"
              >
                <Loader2 className="h-4 w-4 animate-spin" />
                <span className="text-sm text-gray-600">Processing...</span>
              </motion.div>
            )}

            {isSpeaking && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex items-center justify-center space-x-2"
              >
                <div className="w-3 h-3 bg-blue-500 rounded-full animate-pulse" />
                <span className="text-sm text-gray-600">Speaking...</span>
              </motion.div>
            )}

            {!isListening && !loading && !isSpeaking && (
              <p className="text-sm text-gray-500">
                Click the microphone to start speaking in {SUPPORTED_LANGUAGES[selectedLanguage].name}
              </p>
            )}
          </div>

          {/* Conversation Display */}
          <div className="space-y-4">
            {transcript && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-blue-50 rounded-lg p-4"
              >
                <div className="flex items-center justify-between mb-2">
                  <Badge variant="secondary" className="text-xs">
                    You said
                  </Badge>
                  <Badge variant="outline" className="text-xs">
                    {SUPPORTED_LANGUAGES[selectedLanguage].nativeName}
                  </Badge>
                </div>
                <p className="text-gray-900">{transcript}</p>
              </motion.div>
            )}

            {response && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-gray-50 rounded-lg p-4"
              >
                <div className="flex items-center justify-between mb-2">
                  <Badge variant="secondary" className="text-xs">
                    AI Response
                  </Badge>
                  <div className="flex items-center space-x-2">
                    <Badge variant="outline" className="text-xs">
                      {SUPPORTED_LANGUAGES[selectedLanguage].nativeName}
                    </Badge>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => speakText(response)}
                      disabled={isSpeaking}
                      className="h-6 px-2"
                    >
                      <Play className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
                <p className="text-gray-900 whitespace-pre-wrap">{response}</p>
              </motion.div>
            )}
          </div>

          {/* Instructions */}
          <div className="bg-blue-50 rounded-lg p-4">
            <h3 className="font-medium text-blue-900 mb-2">How to use Voice Chat:</h3>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>• Click the microphone button to start speaking</li>
              <li>• Speak clearly in your selected language</li>
              <li>• The AI will respond automatically</li>
              <li>• Click the speaker button to replay responses</li>
              <li>• Change language anytime using the dropdown</li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
