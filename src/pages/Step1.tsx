import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Disclosure } from '@headlessui/react'
import { ChevronDownIcon, CheckCircleIcon } from '@heroicons/react/24/outline'
import { parseResumeWithClaude } from '../utils/api'
import { saveResumeData, getResumeData, getApiKey } from '../utils/storage'
import { saveCurrentStep } from '../utils/storage'
import { toast } from 'sonner'
import { ResumeData, PersonalInfo, WorkExperience, Education, Project } from '../types/resume'
import LoadingSkeleton from '../components/LoadingSkeleton'

const Step1 = () => {
  const navigate = useNavigate()
  const [rawText, setRawText] = useState('')
  const [parsedData, setParsedData] = useState<ResumeData | null>(null)
  const [isEditing, setIsEditing] = useState(false)
  const [isParsing, setIsParsing] = useState(false)
  const [hasApiKey, setHasApiKey] = useState(false)

  useEffect(() => {
    const saved = getResumeData()
    if (saved) {
      setParsedData(saved)
      setIsEditing(true)
    }
    saveCurrentStep(0)
    
    // Check for API key
    const checkApiKey = () => {
      const apiKey = getApiKey()
      setHasApiKey(!!apiKey)
    }
    checkApiKey()
    
    // Listen for API key updates
    window.addEventListener('apiKeyUpdated', checkApiKey)
    return () => window.removeEventListener('apiKeyUpdated', checkApiKey)
  }, [])

  const handleParse = async () => {
    if (!rawText.trim()) {
      toast.error('Please paste your resume text first')
      return
    }

    const apiKey = getApiKey()
    if (!apiKey) {
      toast.error('Please set your Claude API key in Settings first')
      return
    }

    setIsParsing(true)
    try {
      const parsed = await parseResumeWithClaude(apiKey, rawText)
      
      // Ensure all required fields exist with defaults
      const structuredData: ResumeData = {
        personalInfo: parsed.personalInfo || {
          name: '',
          phone: '',
          email: '',
          linkedin: '',
          github: '',
          location: '',
        },
        experienceLevel: parsed.experienceLevel || 'entry-level',
        professionalHeadline: parsed.professionalHeadline || '',
        professionalSummary: parsed.professionalSummary,
        skills: parsed.skills || {
          languages: [],
          frameworks: [],
          tools: [],
          databases: [],
          cloud: [],
        },
        workExperience: parsed.workExperience || [],
        education: parsed.education || [],
        projects: parsed.projects || [],
        certifications: parsed.certifications || [],
        awards: parsed.awards || [],
        resumeLength: parsed.experienceLevel === 'entry-level' ? '1 page' : '2 pages',
        skillsFormat: 'inline',
      }
      
      setParsedData(structuredData)
      setIsEditing(true)
      saveResumeData(structuredData)
      toast.success('Resume parsed successfully!')
    } catch (error: any) {
      console.error('Parse error:', error)
      const errorMessage = error.message || 'Failed to parse resume. Please try again.'
      if (errorMessage.includes('401') || errorMessage.includes('Invalid API key')) {
        toast.error('Invalid API key. Please update it in Settings.')
        window.dispatchEvent(new CustomEvent('apiKeyInvalid'))
      } else if (errorMessage.includes('Failed to parse JSON')) {
        toast.error('Failed to parse AI response. The resume might be too complex. Try simplifying the text or try again.', {
          duration: 5000,
        })
      } else if (errorMessage.includes('Rate limit')) {
        toast.error('Rate limit exceeded. Please wait a moment and try again.')
      } else if (errorMessage.includes('CORS')) {
        toast.error('Network error. Please check your connection and try again.')
      } else {
        toast.error(errorMessage, {
          duration: 5000,
        })
      }
    } finally {
      setIsParsing(false)
    }
  }

  const handleSave = () => {
    if (parsedData) {
      saveResumeData(parsedData)
      saveCurrentStep(1)
      navigate('/step2')
    }
  }

  const updatePersonalInfo = (field: keyof PersonalInfo, value: string) => {
    if (parsedData) {
      setParsedData({
        ...parsedData,
        personalInfo: { ...parsedData.personalInfo, [field]: value },
      })
    }
  }

  const updateExperienceLevel = (level: ResumeData['experienceLevel']) => {
    if (parsedData) {
      setParsedData({
        ...parsedData,
        experienceLevel: level,
        resumeLength: level === 'entry-level' ? '1 page' : '2 pages',
      })
    }
  }

  if (!isEditing) {
    return (
      <div className="glass rounded-2xl p-8 shadow-xl">
        <h2 className="text-3xl font-bold mb-6 gradient-primary bg-clip-text text-transparent">
          Step 1: Paste Your Raw Resume
        </h2>
        <p className="text-gray-600 mb-6">
          Paste your resume text in any format. Our AI will parse and structure it for you.
        </p>

        <textarea
          value={rawText}
          onChange={(e) => setRawText(e.target.value)}
          placeholder="Paste your resume here...&#10;&#10;Example:&#10;John Doe&#10;Email: john@example.com&#10;Phone: (555) 123-4567&#10;&#10;EXPERIENCE&#10;Software Engineer at Tech Corp (2020-Present)&#10;• Developed web applications...&#10;• Led team of 5 developers..."
          className="w-full h-96 p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none font-mono text-sm"
        />

        <button
          onClick={handleParse}
          disabled={!hasApiKey || isParsing || !rawText.trim()}
          className="mt-6 w-full py-4 gradient-primary text-white rounded-lg font-semibold text-lg shadow-lg shadow-indigo-500/50 hover:shadow-xl hover:shadow-indigo-500/60 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {isParsing ? (
            <>
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
              Parsing with Claude AI...
            </>
          ) : (
            'Parse & Structure with Claude AI'
          )}
        </button>
        {!hasApiKey && (
          <p className="mt-2 text-sm text-red-600 text-center">
            Please set your Claude API key in Settings to use this feature
          </p>
        )}
      </div>
    )
  }

  return (
    <div className="glass rounded-2xl p-8 shadow-xl">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-3xl font-bold gradient-primary bg-clip-text text-transparent">
          Review & Edit Your Resume
        </h2>
        <div className="flex items-center gap-4">
          <label className="flex items-center gap-2">
            <span className="text-sm font-medium text-gray-700">Experience Level:</span>
            <select
              value={parsedData?.experienceLevel || 'entry-level'}
              onChange={(e) => updateExperienceLevel(e.target.value as ResumeData['experienceLevel'])}
              className="px-3 py-1 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
            >
              <option value="entry-level">Entry-level (1 page)</option>
              <option value="1-2 years">1-2 years (2 pages)</option>
              <option value="2+ years">2+ years (2 pages)</option>
            </select>
          </label>
        </div>
      </div>

      {parsedData && (
        <div className="space-y-4">
          {/* Personal Info */}
          <Disclosure defaultOpen>
            {({ open }) => (
              <>
                <Disclosure.Button className="flex w-full justify-between items-center p-4 glass rounded-lg hover:bg-white/80 transition-colors">
                  <span className="font-semibold text-lg">Personal Information</span>
                  <ChevronDownIcon className={`w-5 h-5 transition-transform ${open ? 'rotate-180' : ''}`} />
                </Disclosure.Button>
                <Disclosure.Panel className="p-4 space-y-3">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                      <input
                        type="text"
                        value={parsedData.personalInfo.name || ''}
                        onChange={(e) => updatePersonalInfo('name', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                      <input
                        type="email"
                        value={parsedData.personalInfo.email || ''}
                        onChange={(e) => updatePersonalInfo('email', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                      <input
                        type="tel"
                        value={parsedData.personalInfo.phone || ''}
                        onChange={(e) => updatePersonalInfo('phone', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
                      <input
                        type="text"
                        value={parsedData.personalInfo.location || ''}
                        onChange={(e) => updatePersonalInfo('location', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">LinkedIn</label>
                      <input
                        type="text"
                        value={parsedData.personalInfo.linkedin || ''}
                        onChange={(e) => updatePersonalInfo('linkedin', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">GitHub</label>
                      <input
                        type="text"
                        value={parsedData.personalInfo.github || ''}
                        onChange={(e) => updatePersonalInfo('github', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                  </div>
                </Disclosure.Panel>
              </>
            )}
          </Disclosure>

          {/* Professional Headline */}
          <Disclosure defaultOpen>
            {({ open }) => (
              <>
                <Disclosure.Button className="flex w-full justify-between items-center p-4 glass rounded-lg hover:bg-white/80 transition-colors">
                  <span className="font-semibold text-lg">Professional Headline</span>
                  <ChevronDownIcon className={`w-5 h-5 transition-transform ${open ? 'rotate-180' : ''}`} />
                </Disclosure.Button>
                <Disclosure.Panel className="p-4">
                  <input
                    type="text"
                    value={parsedData.professionalHeadline || ''}
                    onChange={(e) => setParsedData({ ...parsedData, professionalHeadline: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    placeholder="e.g., Full-Stack Engineer with 4+ years of experience..."
                  />
                </Disclosure.Panel>
              </>
            )}
          </Disclosure>

          {/* Skills */}
          <Disclosure>
            {({ open }) => (
              <>
                <Disclosure.Button className="flex w-full justify-between items-center p-4 glass rounded-lg hover:bg-white/80 transition-colors">
                  <span className="font-semibold text-lg">Skills</span>
                  <ChevronDownIcon className={`w-5 h-5 transition-transform ${open ? 'rotate-180' : ''}`} />
                </Disclosure.Button>
                <Disclosure.Panel className="p-4 space-y-3">
                  {Object.entries(parsedData.skills).map(([category, items]) => (
                    <div key={category}>
                      <label className="block text-sm font-medium text-gray-700 mb-1 capitalize">{category}</label>
                      <input
                        type="text"
                        value={items.join(', ')}
                        onChange={(e) =>
                          setParsedData({
                            ...parsedData,
                            skills: { ...parsedData.skills, [category]: e.target.value.split(',').map(s => s.trim()).filter(Boolean) },
                          })
                        }
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                        placeholder="Comma-separated values"
                      />
                    </div>
                  ))}
                </Disclosure.Panel>
              </>
            )}
          </Disclosure>

          {/* Work Experience */}
          <Disclosure>
            {({ open }) => (
              <>
                <Disclosure.Button className="flex w-full justify-between items-center p-4 glass rounded-lg hover:bg-white/80 transition-colors">
                  <span className="font-semibold text-lg">Work Experience</span>
                  <ChevronDownIcon className={`w-5 h-5 transition-transform ${open ? 'rotate-180' : ''}`} />
                </Disclosure.Button>
                <Disclosure.Panel className="p-4 space-y-4">
                  {parsedData.workExperience.map((exp, idx) => (
                    <div key={idx} className="p-4 border border-gray-200 rounded-lg">
                      <div className="grid grid-cols-2 gap-4 mb-3">
                        <input
                          type="text"
                          value={exp.company || ''}
                          onChange={(e) => {
                            const newExp = [...parsedData.workExperience]
                            newExp[idx] = { ...exp, company: e.target.value }
                            setParsedData({ ...parsedData, workExperience: newExp })
                          }}
                          placeholder="Company"
                          className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                        />
                        <input
                          type="text"
                          value={exp.title || ''}
                          onChange={(e) => {
                            const newExp = [...parsedData.workExperience]
                            newExp[idx] = { ...exp, title: e.target.value }
                            setParsedData({ ...parsedData, workExperience: newExp })
                          }}
                          placeholder="Job Title"
                          className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                        />
                        <input
                          type="text"
                          value={exp.location || ''}
                          onChange={(e) => {
                            const newExp = [...parsedData.workExperience]
                            newExp[idx] = { ...exp, location: e.target.value }
                            setParsedData({ ...parsedData, workExperience: newExp })
                          }}
                          placeholder="Location"
                          className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                        />
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={exp.startDate || ''}
                            onChange={(e) => {
                              const newExp = [...parsedData.workExperience]
                              newExp[idx] = { ...exp, startDate: e.target.value }
                              setParsedData({ ...parsedData, workExperience: newExp })
                            }}
                            placeholder="Start Date"
                            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                          />
                          <input
                            type="text"
                            value={exp.endDate || ''}
                            onChange={(e) => {
                              const newExp = [...parsedData.workExperience]
                              newExp[idx] = { ...exp, endDate: e.target.value }
                              setParsedData({ ...parsedData, workExperience: newExp })
                            }}
                            placeholder="End Date"
                            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Bullet Points</label>
                        {exp.bullets.map((bullet, bulletIdx) => (
                          <input
                            key={bulletIdx}
                            type="text"
                            value={bullet || ''}
                            onChange={(e) => {
                              const newExp = [...parsedData.workExperience]
                              const newBullets = [...exp.bullets]
                              newBullets[bulletIdx] = e.target.value
                              newExp[idx] = { ...exp, bullets: newBullets }
                              setParsedData({ ...parsedData, workExperience: newExp })
                            }}
                            className="w-full mb-2 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                            placeholder="Achievement or responsibility"
                          />
                        ))}
                      </div>
                    </div>
                  ))}
                </Disclosure.Panel>
              </>
            )}
          </Disclosure>

          {/* Education */}
          <Disclosure>
            {({ open }) => (
              <>
                <Disclosure.Button className="flex w-full justify-between items-center p-4 glass rounded-lg hover:bg-white/80 transition-colors">
                  <span className="font-semibold text-lg">Education</span>
                  <ChevronDownIcon className={`w-5 h-5 transition-transform ${open ? 'rotate-180' : ''}`} />
                </Disclosure.Button>
                <Disclosure.Panel className="p-4 space-y-4">
                  {parsedData.education.map((edu, idx) => (
                    <div key={idx} className="p-4 border border-gray-200 rounded-lg">
                      <div className="grid grid-cols-2 gap-4">
                        <input
                          type="text"
                          value={edu.degree || ''}
                          onChange={(e) => {
                            const newEdu = [...parsedData.education]
                            newEdu[idx] = { ...edu, degree: e.target.value }
                            setParsedData({ ...parsedData, education: newEdu })
                          }}
                          placeholder="Degree"
                          className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                        />
                        <input
                          type="text"
                          value={edu.school || ''}
                          onChange={(e) => {
                            const newEdu = [...parsedData.education]
                            newEdu[idx] = { ...edu, school: e.target.value }
                            setParsedData({ ...parsedData, education: newEdu })
                          }}
                          placeholder="School"
                          className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                        />
                        <input
                          type="text"
                          value={edu.location || ''}
                          onChange={(e) => {
                            const newEdu = [...parsedData.education]
                            newEdu[idx] = { ...edu, location: e.target.value }
                            setParsedData({ ...parsedData, education: newEdu })
                          }}
                          placeholder="Location"
                          className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                        />
                        <input
                          type="text"
                          value={edu.graduationYear || ''}
                          onChange={(e) => {
                            const newEdu = [...parsedData.education]
                            newEdu[idx] = { ...edu, graduationYear: e.target.value }
                            setParsedData({ ...parsedData, education: newEdu })
                          }}
                          placeholder="Graduation Year"
                          className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                        />
                      </div>
                    </div>
                  ))}
                </Disclosure.Panel>
              </>
            )}
          </Disclosure>

          {/* Projects */}
          <Disclosure>
            {({ open }) => (
              <>
                <Disclosure.Button className="flex w-full justify-between items-center p-4 glass rounded-lg hover:bg-white/80 transition-colors">
                  <span className="font-semibold text-lg">Projects</span>
                  <ChevronDownIcon className={`w-5 h-5 transition-transform ${open ? 'rotate-180' : ''}`} />
                </Disclosure.Button>
                <Disclosure.Panel className="p-4 space-y-4">
                  {parsedData.projects.map((project, idx) => (
                    <div key={idx} className="p-4 border border-gray-200 rounded-lg">
                      <input
                        type="text"
                        value={project.name || ''}
                        onChange={(e) => {
                          const newProjects = [...parsedData.projects]
                          newProjects[idx] = { ...project, name: e.target.value }
                          setParsedData({ ...parsedData, projects: newProjects })
                        }}
                        placeholder="Project Name"
                        className="w-full mb-2 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                      />
                      <textarea
                        value={project.description || ''}
                        onChange={(e) => {
                          const newProjects = [...parsedData.projects]
                          newProjects[idx] = { ...project, description: e.target.value }
                          setParsedData({ ...parsedData, projects: newProjects })
                        }}
                        placeholder="Description"
                        className="w-full mb-2 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                        rows={2}
                      />
                    </div>
                  ))}
                </Disclosure.Panel>
              </>
            )}
          </Disclosure>

          <div className="flex justify-end gap-4 pt-6">
            <button
              onClick={() => setIsEditing(false)}
              className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Back to Input
            </button>
            <button
              onClick={handleSave}
              className="px-6 py-2 gradient-primary text-white rounded-lg font-semibold shadow-lg shadow-indigo-500/50 hover:shadow-xl transition-all duration-200 flex items-center gap-2"
            >
              Save & Continue
              <CheckCircleIcon className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default Step1

