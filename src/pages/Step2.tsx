import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { CheckCircleIcon } from '@heroicons/react/24/outline'
import { extractJDKeywords } from '../utils/api'
import { getApiKey } from '../utils/storage'
import { saveJDKeywords, getJDKeywords, JDKeywords, saveCurrentStep } from '../utils/storage'
import { toast } from 'sonner'
import KeywordTag from '../components/KeywordTag'
import LoadingSkeleton from '../components/LoadingSkeleton'

const Step2 = () => {
  const navigate = useNavigate()
  const [jobDescription, setJobDescription] = useState('')
  const [keywords, setKeywords] = useState<JDKeywords | null>(null)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [hasApiKey, setHasApiKey] = useState(false)

  useEffect(() => {
    saveCurrentStep(1)
    
    // Check for API key
    const checkApiKey = () => {
      const apiKey = getApiKey()
      setHasApiKey(!!apiKey)
    }
    checkApiKey()
    
    // Load saved keywords
    const saved = getJDKeywords()
    if (saved) {
      setKeywords(saved)
    }
    
    // Listen for API key updates
    window.addEventListener('apiKeyUpdated', checkApiKey)
    return () => window.removeEventListener('apiKeyUpdated', checkApiKey)
  }, [])

  const handleAnalyze = async () => {
    if (!jobDescription.trim()) {
      toast.error('Please paste a job description first')
      return
    }

    const apiKey = getApiKey()
    if (!apiKey) {
      toast.error('Please set your Claude API key in Settings first')
      return
    }

    setIsAnalyzing(true)
    try {
      const extracted = await extractJDKeywords(apiKey, jobDescription)
      
      // Ensure all required fields exist
      const structuredKeywords: JDKeywords = {
        hardSkills: extracted.hardSkills || [],
        softSkills: extracted.softSkills || [],
        verbs: extracted.verbs || [],
        domains: extracted.domains || [],
      }
      
      setKeywords(structuredKeywords)
      saveJDKeywords(structuredKeywords)
      toast.success('Keywords extracted successfully!')
    } catch (error: any) {
      console.error('Extract error:', error)
      const errorMessage = error.message || 'Failed to extract keywords. Please try again.'
      if (errorMessage.includes('401') || errorMessage.includes('Invalid API key')) {
        toast.error('Invalid API key. Please update it in Settings.')
        window.dispatchEvent(new CustomEvent('apiKeyInvalid'))
      } else {
        toast.error(errorMessage)
      }
    } finally {
      setIsAnalyzing(false)
    }
  }

  const handleRemoveKeyword = (category: keyof JDKeywords, index: number) => {
    if (!keywords) return
    
    const updated = { ...keywords }
    updated[category] = updated[category].filter((_, i) => i !== index)
    setKeywords(updated)
    saveJDKeywords(updated)
  }

  const handleContinue = () => {
    if (!keywords || Object.values(keywords).every(arr => arr.length === 0)) {
      toast.error('Please analyze the job description first')
      return
    }
    saveCurrentStep(2)
    navigate('/step3')
  }

  return (
    <div className="glass rounded-2xl p-8 shadow-xl">
      <h2 className="text-3xl font-bold mb-6 gradient-primary bg-clip-text text-transparent">
        Step 2: Paste Job Description
      </h2>
      <p className="text-gray-600 mb-6">
        Paste the job description here. Claude AI will extract key keywords to tailor your resume.
      </p>

      <textarea
        value={jobDescription}
        onChange={(e) => setJobDescription(e.target.value)}
        placeholder="Paste job description here..."
        className="w-full h-96 p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none"
      />

      <button
        onClick={handleAnalyze}
        disabled={!hasApiKey || isAnalyzing || !jobDescription.trim()}
        className="mt-6 w-full py-4 gradient-primary text-white rounded-lg font-semibold text-lg shadow-lg shadow-indigo-500/50 hover:shadow-xl hover:shadow-indigo-500/60 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
      >
        {isAnalyzing ? (
          <>
            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
            Analyzing JD with Claude AI...
          </>
        ) : (
          'Analyze JD with Claude AI'
        )}
      </button>

      {!hasApiKey && (
        <p className="mt-2 text-sm text-red-600 text-center">
          Please set your Claude API key in Settings to use this feature
        </p>
      )}

      {keywords && (
        <div className="mt-8 space-y-6">
          <h3 className="text-xl font-semibold text-gray-800">Extracted Keywords</h3>
          
          {keywords.hardSkills.length > 0 && (
            <div>
              <h4 className="text-sm font-medium text-gray-700 mb-2">Hard Skills</h4>
              <div className="flex flex-wrap gap-2">
                {keywords.hardSkills.map((skill, idx) => (
                  <KeywordTag
                    key={idx}
                    keyword={skill}
                    category="hardSkills"
                    onRemove={() => handleRemoveKeyword('hardSkills', idx)}
                  />
                ))}
              </div>
            </div>
          )}

          {keywords.softSkills.length > 0 && (
            <div>
              <h4 className="text-sm font-medium text-gray-700 mb-2">Soft Skills</h4>
              <div className="flex flex-wrap gap-2">
                {keywords.softSkills.map((skill, idx) => (
                  <KeywordTag
                    key={idx}
                    keyword={skill}
                    category="softSkills"
                    onRemove={() => handleRemoveKeyword('softSkills', idx)}
                  />
                ))}
              </div>
            </div>
          )}

          {keywords.verbs.length > 0 && (
            <div>
              <h4 className="text-sm font-medium text-gray-700 mb-2">Action Verbs</h4>
              <div className="flex flex-wrap gap-2">
                {keywords.verbs.map((verb, idx) => (
                  <KeywordTag
                    key={idx}
                    keyword={verb}
                    category="verbs"
                    onRemove={() => handleRemoveKeyword('verbs', idx)}
                  />
                ))}
              </div>
            </div>
          )}

          {keywords.domains.length > 0 && (
            <div>
              <h4 className="text-sm font-medium text-gray-700 mb-2">Domains</h4>
              <div className="flex flex-wrap gap-2">
                {keywords.domains.map((domain, idx) => (
                  <KeywordTag
                    key={idx}
                    keyword={domain}
                    category="domains"
                    onRemove={() => handleRemoveKeyword('domains', idx)}
                  />
                ))}
              </div>
            </div>
          )}

          <button
            onClick={handleContinue}
            className="w-full py-3 gradient-primary text-white rounded-lg font-semibold shadow-lg shadow-indigo-500/50 hover:shadow-xl transition-all duration-200 flex items-center justify-center gap-2"
          >
            Continue to Tailoring
            <CheckCircleIcon className="w-5 h-5" />
          </button>
        </div>
      )}
    </div>
  )
}

export default Step2
