'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { useAuth } from '@/contexts/AuthContext'
import { SUPPORTED_LANGUAGES, SupportedLanguage } from '@/lib/types'
import { toast } from 'sonner'
import { FileCheck, HelpCircle, Loader2, Search, BookOpen, AlertCircle } from 'lucide-react'

const FORM_CATEGORIES = [
  {
    id: 'identity',
    name: 'Identity Documents',
    forms: [
      'Aadhaar Card Application',
      'Passport Application',
      'Voter ID Card',
      'PAN Card Application',
      'Driving License'
    ]
  },
  {
    id: 'income',
    name: 'Income & Tax',
    forms: [
      'Income Tax Return (ITR)',
      'Income Certificate',
      'Salary Certificate',
      'Tax Exemption Forms',
      'GST Registration'
    ]
  },
  {
    id: 'social',
    name: 'Social Welfare',
    forms: [
      'Ration Card Application',
      'BPL Certificate',
      'Caste Certificate',
      'Disability Certificate',
      'Senior Citizen Card'
    ]
  },
  {
    id: 'property',
    name: 'Property & Land',
    forms: [
      'Property Registration',
      'Land Records (Pahani)',
      'Building Permission',
      'Property Tax Forms',
      'Mutation Certificate'
    ]
  },
  {
    id: 'business',
    name: 'Business & Trade',
    forms: [
      'Business License',
      'Shop Act License',
      'MSME Registration',
      'Import/Export License',
      'Professional Tax Registration'
    ]
  }
]

export default function GovernmentFormsInterface() {
  const { user } = useAuth()
  const [selectedLanguage, setSelectedLanguage] = useState<SupportedLanguage>('en')
  const [selectedCategory, setSelectedCategory] = useState('')
  const [selectedForm, setSelectedForm] = useState('')
  const [customForm, setCustomForm] = useState('')
  const [query, setQuery] = useState('')
  const [response, setResponse] = useState('')
  const [loading, setLoading] = useState(false)

  const handleGetHelp = async () => {
    if ((!selectedForm && !customForm) || !query.trim()) {
      toast.error('Please select a form and enter your question')
      return
    }

    const formType = selectedForm || customForm
    setLoading(true)

    try {
      // Get form help via API
      const apiResponse = await fetch('/api/forms', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          formType: formType,
          query: query,
          language: selectedLanguage
        })
      })

      if (!apiResponse.ok) {
        throw new Error('Failed to get form assistance')
      }

      const data = await apiResponse.json()
      const help = data.help
      setResponse(help)
      toast.success('Form assistance generated!')
    } catch (error) {
      console.error('Form help error:', error)
      toast.error('Failed to get form assistance. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleCategoryChange = (categoryId: string) => {
    setSelectedCategory(categoryId)
    setSelectedForm('')
  }

  const selectedCategoryData = FORM_CATEGORIES.find(cat => cat.id === selectedCategory)

  return (
    <div className="h-full">
      <Card className="h-full">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center space-x-2">
              <FileCheck className="h-5 w-5" />
              <span>Government Forms Assistant</span>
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
          {/* Form Selection */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">
                Form Category
              </label>
              <Select value={selectedCategory} onValueChange={(value) => value && handleCategoryChange(value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a category" />
                </SelectTrigger>
                <SelectContent>
                  {FORM_CATEGORIES.map((category) => (
                    <SelectItem key={category.id} value={category.id}>
                      {category.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">
                Specific Form
              </label>
              <Select 
                value={selectedForm} 
                onValueChange={(value) => value && setSelectedForm(value)}
                disabled={!selectedCategory}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a form" />
                </SelectTrigger>
                <SelectContent>
                  {selectedCategoryData?.forms.map((form) => (
                    <SelectItem key={form} value={form}>
                      {form}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Custom Form Input */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">
              Or enter a custom form name
            </label>
            <Input
              value={customForm}
              onChange={(e) => {
                setCustomForm(e.target.value)
                if (e.target.value) {
                  setSelectedForm('')
                  setSelectedCategory('')
                }
              }}
              placeholder="e.g., Marriage Certificate, Birth Certificate, etc."
            />
          </div>

          {/* Query Input */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">
              Your Question
            </label>
            <Textarea
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Ask your question about the form in ${SUPPORTED_LANGUAGES[selectedLanguage].name}...`}
              className="min-h-[100px]"
            />
          </div>

          {/* Get Help Button */}
          <div className="flex justify-center">
            <Button
              onClick={handleGetHelp}
              disabled={(!selectedForm && !customForm) || !query.trim() || loading}
              size="lg"
              className="px-8"
            >
              {loading ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <HelpCircle className="mr-2 h-4 w-4" />
              )}
              Get Form Help
            </Button>
          </div>

          {/* Response Display */}
          {response && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-4"
            >
              <Separator />
              <div className="bg-green-50 rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <Badge variant="secondary" className="text-xs">
                    Form Assistance
                  </Badge>
                  <Badge variant="outline" className="text-xs">
                    {SUPPORTED_LANGUAGES[selectedLanguage].nativeName}
                  </Badge>
                </div>
                <div className="prose prose-sm max-w-none">
                  <p className="whitespace-pre-wrap text-gray-900">{response}</p>
                </div>
              </div>
            </motion.div>
          )}

          {/* Quick Tips */}
          <Separator />
          <div className="bg-blue-50 rounded-lg p-4">
            <h3 className="flex items-center font-medium text-blue-900 mb-3">
              <BookOpen className="h-4 w-4 mr-2" />
              Quick Tips for Government Forms
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm text-blue-800">
              <div className="space-y-2">
                <p>• Keep all original documents ready</p>
                <p>• Make photocopies of required documents</p>
                <p>• Fill forms in clear, legible handwriting</p>
              </div>
              <div className="space-y-2">
                <p>• Double-check all information before submission</p>
                <p>• Keep receipt/acknowledgment safe</p>
                <p>• Follow up on application status regularly</p>
              </div>
            </div>
          </div>

          {/* Common Questions */}
          <div>
            <h3 className="font-medium text-gray-900 mb-3">Common Questions</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {[
                "What documents do I need?",
                "How long does processing take?",
                "What are the fees involved?",
                "Where do I submit the form?",
                "How to track application status?",
                "What if my application is rejected?"
              ].map((question, index) => (
                <motion.div
                  key={index}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Card 
                    className="cursor-pointer hover:shadow-md transition-shadow p-3"
                    onClick={() => setQuery(question)}
                  >
                    <p className="text-sm text-gray-700">{question}</p>
                  </Card>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Disclaimer */}
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <div className="flex items-start space-x-2">
              <AlertCircle className="h-5 w-5 text-yellow-600 mt-0.5" />
              <div className="text-sm text-yellow-800">
                <p className="font-medium mb-1">Important Disclaimer</p>
                <p>
                  This is an AI assistant providing general guidance. Always verify information 
                  with official government websites and offices. Requirements may vary by state 
                  and can change over time.
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
