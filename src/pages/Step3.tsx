import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { CheckCircleIcon, ArrowRightIcon } from '@heroicons/react/24/outline'
import { tailorResumeWithClaude } from '../utils/api'
import { getApiKey } from '../utils/storage'
import {
  getResumeData,
  getJDKeywords,
  saveTailoredResume,
  getTailoredResume,
  saveCurrentStep,
} from '../utils/storage'
import { ResumeData } from '../types/resume'
import { toast } from 'sonner'
import ResumeComparison from '../components/ResumeComparison'
import LoadingSkeleton from '../components/LoadingSkeleton'

const Step3 = () => {
  const navigate = useNavigate()
  const [originalResume, setOriginalResume] = useState<ResumeData | null>(null)
  const [tailoredResume, setTailoredResume] = useState<ResumeData | null>(null)
  const [isTailoring, setIsTailoring] = useState(false)
  const [hasApiKey, setHasApiKey] = useState(false)
  const [acceptedSections, setAcceptedSections] = useState<Set<string>>(new Set())

  useEffect(() => {
    saveCurrentStep(2)
    
    // Check for API key
    const checkApiKey = () => {
      const apiKey = getApiKey()
      setHasApiKey(!!apiKey)
    }
    checkApiKey()
    
    // Load resume data and keywords
    const resume = getResumeData()
    const keywords = getJDKeywords()
    const savedTailored = getTailoredResume()
    
    if (!resume) {
      toast.error('Please complete Step 1 first')
      return
    }
    
    if (!keywords) {
      toast.error('Please complete Step 2 first')
      return
    }
    
    setOriginalResume(resume)
    
    if (savedTailored) {
      setTailoredResume(savedTailored)
    }
    
    // Listen for API key updates
    window.addEventListener('apiKeyUpdated', checkApiKey)
    return () => window.removeEventListener('apiKeyUpdated', checkApiKey)
  }, [])

  const handleTailor = async () => {
    if (!originalResume) {
      toast.error('No resume data found')
      return
    }

    const keywords = getJDKeywords()
    if (!keywords) {
      toast.error('No keywords found. Please complete Step 2 first.')
      return
    }

    const apiKey = getApiKey()
    if (!apiKey) {
      toast.error('Please set your Claude API key in Settings first')
      return
    }

    setIsTailoring(true)
    try {
      const tailored = await tailorResumeWithClaude(apiKey, originalResume, keywords)
      
      // Ensure all required fields exist with defaults
      const structuredTailored: ResumeData = {
        personalInfo: tailored.personalInfo || originalResume.personalInfo,
        experienceLevel: tailored.experienceLevel || originalResume.experienceLevel,
        professionalHeadline: tailored.professionalHeadline || originalResume.professionalHeadline,
        professionalSummary: tailored.professionalSummary,
        skills: tailored.skills || originalResume.skills,
        workExperience: tailored.workExperience || originalResume.workExperience,
        education: tailored.education || originalResume.education,
        projects: tailored.projects || originalResume.projects,
        certifications: tailored.certifications || originalResume.certifications,
        awards: tailored.awards || originalResume.awards,
        resumeLength: tailored.resumeLength || originalResume.resumeLength,
        skillsFormat: tailored.skillsFormat || 'inline',
      }
      
      // Limit work experience bullets to 1-2 most relevant per job
      structuredTailored.workExperience = structuredTailored.workExperience.map(exp => ({
        ...exp,
        bullets: exp.bullets.slice(0, 2), // Keep only top 2
      }))
      
      setTailoredResume(structuredTailored)
      saveTailoredResume(structuredTailored)
      setAcceptedSections(new Set())
      toast.success('Resume tailored successfully!')
    } catch (error: any) {
      console.error('Tailor error:', error)
      const errorMessage = error.message || 'Failed to tailor resume. Please try again.'
      if (errorMessage.includes('401') || errorMessage.includes('Invalid API key')) {
        toast.error('Invalid API key. Please update it in Settings.')
        window.dispatchEvent(new CustomEvent('apiKeyInvalid'))
      } else {
        toast.error(errorMessage)
      }
    } finally {
      setIsTailoring(false)
    }
  }

  const handleAcceptSection = (section: string) => {
    const newAccepted = new Set(acceptedSections)
    newAccepted.add(section)
    setAcceptedSections(newAccepted)
  }

  const handleRejectSection = (section: string) => {
    const newAccepted = new Set(acceptedSections)
    newAccepted.delete(section)
    setAcceptedSections(newAccepted)
    
    // Revert to original for this section
    if (originalResume && tailoredResume) {
      const updated = { ...tailoredResume }
      
      if (section === 'headline') {
        updated.professionalHeadline = originalResume.professionalHeadline
      } else if (section === 'skills') {
        updated.skills = originalResume.skills
      } else if (section.startsWith('exp-')) {
        const idx = parseInt(section.split('-')[1])
        if (updated.workExperience[idx]) {
          updated.workExperience[idx] = originalResume.workExperience[idx]
        }
      } else if (section === 'projects') {
        updated.projects = originalResume.projects
      }
      
      setTailoredResume(updated)
      saveTailoredResume(updated)
    }
  }

  const handleAcceptAll = () => {
    if (tailoredResume) {
      saveTailoredResume(tailoredResume)
      toast.success('All changes applied!')
      navigate('/step4')
    }
  }

  const handleContinue = () => {
    if (!tailoredResume) {
      toast.error('Please tailor your resume first')
      return
    }
    navigate('/step4')
  }

  if (!originalResume) {
    return (
      <div className="glass rounded-2xl p-8 shadow-xl">
        <p className="text-gray-600 text-center">Loading resume data...</p>
      </div>
    )
  }

  return (
    <div className="glass rounded-2xl p-8 shadow-xl">
      <h2 className="text-3xl font-bold mb-6 gradient-primary bg-clip-text text-transparent">
        Step 3: Tailored Resume Preview
      </h2>
      <p className="text-gray-600 mb-6">
        Review your tailored resume. Compare original vs tailored versions and accept/reject changes per section.
      </p>

      {!tailoredResume ? (
        <div>
          <button
            onClick={handleTailor}
            disabled={!hasApiKey || isTailoring}
            className="w-full py-4 gradient-primary text-white rounded-lg font-semibold text-lg shadow-lg shadow-indigo-500/50 hover:shadow-xl hover:shadow-indigo-500/60 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {isTailoring ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                Tailoring Resume with Claude AI...
              </>
            ) : (
              'Tailor My Resume with Claude AI'
            )}
          </button>
          {!hasApiKey && (
            <p className="mt-2 text-sm text-red-600 text-center">
              Please set your Claude API key in Settings to use this feature
            </p>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          <ResumeComparison
            original={originalResume}
            tailored={tailoredResume}
            onAcceptSection={handleAcceptSection}
            onRejectSection={handleRejectSection}
            onAcceptAll={handleAcceptAll}
            acceptedSections={acceptedSections}
            onUpdateTailored={(updated) => {
              setTailoredResume(updated)
              saveTailoredResume(updated)
            }}
            keywords={getJDKeywords() || undefined}
          />

          <div className="flex justify-end gap-4 pt-6 border-t">
            <button
              onClick={handleTailor}
              disabled={isTailoring}
              className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
            >
              Re-tailor
            </button>
            <button
              onClick={handleContinue}
              className="px-6 py-2 gradient-primary text-white rounded-lg font-semibold shadow-lg shadow-indigo-500/50 hover:shadow-xl transition-all duration-200 flex items-center gap-2"
            >
              Continue to Download
              <ArrowRightIcon className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default Step3
