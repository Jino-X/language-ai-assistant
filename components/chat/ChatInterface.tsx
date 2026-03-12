'use client'

import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { useAuth } from '@/contexts/AuthContext'
import { SUPPORTED_LANGUAGES, SupportedLanguage } from '@/lib/types'
import { supabase } from '@/lib/supabase'
import { toast } from 'sonner'
import { Send, Bot, User, Loader2, Languages } from 'lucide-react'

interface Message {
  id: string
  content: string
  role: 'user' | 'assistant'
  language: SupportedLanguage
  timestamp: Date
}

interface Conversation {
  id: string
  title: string
  language: SupportedLanguage
  messages: Message[]
}

export default function ChatInterface() {
  const { user } = useAuth()
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [activeConversation, setActiveConversation] = useState<Conversation | null>(null)
  const [message, setMessage] = useState('')
  const [selectedLanguage, setSelectedLanguage] = useState<SupportedLanguage>('en')
  const [loading, setLoading] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [activeConversation?.messages])

  const createNewConversation = async (firstMessage: string, language: SupportedLanguage) => {
    if (!user) return null

    try {
      const { data, error } = await supabase
        .from('conversations')
        .insert({
          user_id: user.id,
          title: firstMessage.slice(0, 50) + (firstMessage.length > 50 ? '...' : ''),
          language: language
        })
        .select()
        .single()

      if (error) throw error

      const newConversation: Conversation = {
        id: data.id,
        title: data.title,
        language: language,
        messages: []
      }

      setConversations(prev => [newConversation, ...prev])
      setActiveConversation(newConversation)
      return newConversation
    } catch (error) {
      console.error('Error creating conversation:', error)
      toast.error('Failed to create conversation')
      return null
    }
  }

  const saveMessage = async (conversationId: string, content: string, role: 'user' | 'assistant', language: SupportedLanguage) => {
    try {
      const { data, error } = await supabase
        .from('messages')
        .insert({
          conversation_id: conversationId,
          content,
          role,
          language
        })
        .select()
        .single()

      if (error) throw error
      return data
    } catch (error) {
      console.error('Error saving message:', error)
      return null
    }
  }

  const handleSendMessage = async () => {
    if (!message.trim() || loading) return

    const userMessage = message.trim()
    setMessage('')
    setLoading(true)

    try {
      // Use selected language or default to English
      const messageLanguage = selectedLanguage

      // Create conversation if none exists
      let conversation = activeConversation
      if (!conversation) {
        conversation = await createNewConversation(userMessage, messageLanguage)
        if (!conversation) {
          setLoading(false)
          return
        }
      }

      // Add user message to UI
      const userMsg: Message = {
        id: Date.now().toString(),
        content: userMessage,
        role: 'user',
        language: messageLanguage,
        timestamp: new Date()
      }

      setActiveConversation(prev => prev ? {
        ...prev,
        messages: [...prev.messages, userMsg]
      } : null)

      // Save user message to database
      await saveMessage(conversation.id, userMessage, 'user', messageLanguage)

      // Generate AI response via API
      const apiResponse = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: userMessage,
          language: messageLanguage
        })
      })

      if (!apiResponse.ok) {
        throw new Error('Failed to get AI response')
      }

      const data = await apiResponse.json()
      const response = data.response
      const detectedLanguage = data.detectedLanguage || messageLanguage

      // Add AI response to UI
      const aiMsg: Message = {
        id: (Date.now() + 1).toString(),
        content: response,
        role: 'assistant',
        language: detectedLanguage,
        timestamp: new Date()
      }

      setActiveConversation(prev => prev ? {
        ...prev,
        messages: [...prev.messages, aiMsg]
      } : null)

      // Save AI response to database
      await saveMessage(conversation.id, response, 'assistant', detectedLanguage)

    } catch (error) {
      console.error('Error sending message:', error)
      toast.error('Failed to send message')
    } finally {
      setLoading(false)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  return (
    <div className="h-full flex flex-col">
      <Card className="flex-1 flex flex-col">
        <CardHeader className="border-b">
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center space-x-2">
              <Bot className="h-5 w-5" />
              <span>Multilingual Chat</span>
            </CardTitle>
            <div className="flex items-center space-x-2">
              <Select value={selectedLanguage} onValueChange={(value) => value && setSelectedLanguage(value as SupportedLanguage)}>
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
          </div>
        </CardHeader>

        <CardContent className="flex-1 flex flex-col p-0">
          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {!activeConversation?.messages.length ? (
              <div className="flex flex-col items-center justify-center h-full text-center space-y-4">
                <div className="p-4 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full">
                  <Languages className="h-8 w-8 text-white" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">Start a conversation</h3>
                  <p className="text-gray-500 mt-1">
                    Ask me anything in Telugu, Tamil, Hindi, or English
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {Object.entries(SUPPORTED_LANGUAGES).map(([code, lang]) => (
                    <Badge key={code} variant="secondary" className="text-xs">
                      {lang.nativeName}
                    </Badge>
                  ))}
                </div>
              </div>
            ) : (
              <AnimatePresence>
                {activeConversation.messages.map((msg) => (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div className={`flex items-start space-x-2 max-w-[80%] ${
                      msg.role === 'user' ? 'flex-row-reverse space-x-reverse' : ''
                    }`}>
                      <Avatar className="h-8 w-8">
                        <AvatarFallback>
                          {msg.role === 'user' ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
                        </AvatarFallback>
                      </Avatar>
                      <div className={`rounded-lg p-3 ${
                        msg.role === 'user' 
                          ? 'bg-blue-500 text-white' 
                          : 'bg-gray-100 text-gray-900'
                      }`}>
                        <p className="whitespace-pre-wrap">{msg.content}</p>
                        <div className="flex items-center justify-between mt-2 text-xs opacity-70">
                          <Badge variant="secondary" className="text-xs">
                            {SUPPORTED_LANGUAGES[msg.language].nativeName}
                          </Badge>
                          <span>{msg.timestamp.toLocaleTimeString()}</span>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            )}
            {loading && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex justify-start"
              >
                <div className="flex items-center space-x-2">
                  <Avatar className="h-8 w-8">
                    <AvatarFallback>
                      <Bot className="h-4 w-4" />
                    </AvatarFallback>
                  </Avatar>
                  <div className="bg-gray-100 rounded-lg p-3">
                    <div className="flex items-center space-x-2">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span className="text-sm text-gray-600">Thinking...</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div className="border-t p-4">
            <div className="flex space-x-2">
              <Input
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder={`Type your message in ${SUPPORTED_LANGUAGES[selectedLanguage].name}...`}
                disabled={loading}
                className="flex-1"
              />
              <Button 
                onClick={handleSendMessage} 
                disabled={!message.trim() || loading}
                size="icon"
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
