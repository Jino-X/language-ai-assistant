'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { useAuth } from '@/contexts/AuthContext'
import {
  MessageCircle,
  FileText,
  Mic,
  FileCheck,
  Settings,
  LogOut,
  Languages,
  Plus,
  History
} from 'lucide-react'
import ChatInterface from '@/components/chat/ChatInterface'
import TranslationInterface from '@/components/translation/TranslationInterface'
import VoiceChatInterface from '@/components/voice/VoiceChatInterface'
import GovernmentFormsInterface from '@/components/forms/GovernmentFormsInterface'
import { SUPPORTED_LANGUAGES } from '@/lib/types'

export default function Dashboard() {
  const { user, signOut } = useAuth()
  const [activeTab, setActiveTab] = useState('chat')
  const [userProfile, setUserProfile] = useState({
    preferredLanguage: 'en',
    fullName: user?.user_metadata?.full_name || 'User'
  })

  const handleSignOut = async () => {
    try {
      await signOut()
    } catch (error) {
      console.error('Sign out error:', error)
    }
  }

  const features = [
    {
      id: 'chat',
      title: 'Multilingual Chat',
      description: 'Chat in Telugu, Tamil, Hindi, or English',
      icon: MessageCircle,
      color: 'from-blue-500 to-blue-600'
    },
    {
      id: 'translate',
      title: 'Document Translation',
      description: 'Translate documents between languages',
      icon: FileText,
      color: 'from-green-500 to-green-600'
    },
    {
      id: 'voice',
      title: 'Voice Chat',
      description: 'Speak naturally in your language',
      icon: Mic,
      color: 'from-purple-500 to-purple-600'
    },
    {
      id: 'forms',
      title: 'Government Forms',
      description: 'Get help with official forms',
      icon: FileCheck,
      color: 'from-orange-500 to-orange-600'
    }
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="p-2 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-lg">
              <Languages className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-semibold text-gray-900">AI Language Assistant</h1>
              <p className="text-sm text-gray-500">
                Welcome back, {userProfile.fullName}
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <Badge variant="secondary" className="text-xs">
              {SUPPORTED_LANGUAGES[userProfile.preferredLanguage as keyof typeof SUPPORTED_LANGUAGES]?.nativeName}
            </Badge>
            <Avatar>
              <AvatarFallback>
                {userProfile.fullName.charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <Button variant="ghost" size="sm" onClick={handleSignOut}>
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </header>

      <div className="flex h-[calc(100vh-80px)]">
        {/* Sidebar */}
        <aside className="w-80 bg-white border-r border-gray-200 p-6">
          <div className="space-y-6">
            <div>
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Features</h2>
              <div className="grid gap-3">
                {features.map((feature) => {
                  const Icon = feature.icon
                  return (
                    <motion.div
                      key={feature.id}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <Card
                        className={`cursor-pointer transition-all ${activeTab === feature.id
                            ? 'ring-2 ring-blue-500 bg-blue-50'
                            : 'hover:shadow-md'
                          }`}
                        onClick={() => setActiveTab(feature.id)}
                      >
                        <CardContent className="p-4">
                          <div className="flex items-center space-x-3">
                            <div className={`p-2 bg-gradient-to-r ${feature.color} rounded-lg`}>
                              <Icon className="h-5 w-5 text-white" />
                            </div>
                            <div className="flex-1">
                              <h3 className="font-medium text-gray-900">{feature.title}</h3>
                              <p className="text-sm text-gray-500">{feature.description}</p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  )
                })}
              </div>
            </div>

            <Separator />

            <div>
              <h3 className="text-sm font-medium text-gray-900 mb-3">Recent Activity</h3>
              <div className="space-y-2">
                <div className="flex items-center space-x-2 text-sm text-gray-600">
                  <History className="h-4 w-4" />
                  <span>No recent activity</span>
                </div>
              </div>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-6">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="h-full"
          >
            {activeTab === 'chat' && <ChatInterface />}
            {activeTab === 'translate' && <TranslationInterface />}
            {activeTab === 'voice' && <VoiceChatInterface />}
            {activeTab === 'forms' && <GovernmentFormsInterface />}
          </motion.div>
        </main>
      </div>
    </div>
  )
}
