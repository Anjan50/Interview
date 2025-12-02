import { useState } from 'react'
import { CheckIcon, XMarkIcon, PencilIcon, SparklesIcon, Bars3Icon } from '@heroicons/react/24/outline'
import { ResumeData, WorkExperience, Project, Skills } from '../types/resume'
import WorkExperienceEditor from './WorkExperienceEditor'
import { improveSectionWithClaude } from '../utils/api'
import { getApiKey, getJDKeywords } from '../utils/storage'
import { toast } from 'sonner'

interface ResumeComparisonProps {
  original: ResumeData
  tailored: ResumeData
  onAcceptSection: (section: string) => void
  onRejectSection: (section: string) => void
  onAcceptAll: () => void
  acceptedSections: Set<string>
  onUpdateTailored: (updated: ResumeData) => void
  keywords?: any
}

const ResumeComparison = ({
  original,
  tailored,
  onAcceptSection,
  onRejectSection,
  onAcceptAll,
  acceptedSections,
  onUpdateTailored,
  keywords,
}: ResumeComparisonProps) => {
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set(['headline', 'skills']))
  const [editingSummary, setEditingSummary] = useState(false)
  const [summaryText, setSummaryText] = useState(tailored.professionalSummary || '')
  const [improvingSection, setImprovingSection] = useState<string | null>(null)
  const [editingSkills, setEditingSkills] = useState(false)
  const [editingProjects, setEditingProjects] = useState<number | null>(null)
  const [draggedSection, setDraggedSection] = useState<string | null>(null)
  
  // Default section order if not set
  const defaultSectionOrder = ['headline', 'summary', 'skills', 'experience', 'education', 'projects']
  const sectionOrder = tailored.sectionOrder || defaultSectionOrder

  const handleDragStart = (e: React.DragEvent, section: string) => {
    setDraggedSection(section)
    e.dataTransfer.effectAllowed = 'move'
    e.dataTransfer.setData('text/plain', section)
    // Add visual feedback
    if (e.currentTarget instanceof HTMLElement) {
      e.currentTarget.style.opacity = '0.5'
    }
  }

  const handleDragEnd = (e: React.DragEvent) => {
    // Reset visual feedback
    if (e.currentTarget instanceof HTMLElement) {
      e.currentTarget.style.opacity = '1'
    }
    setDraggedSection(null)
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    e.dataTransfer.dropEffect = 'move'
    // Add visual feedback for drop target
    if (e.currentTarget instanceof HTMLElement) {
      e.currentTarget.style.borderColor = '#6366f1'
    }
  }

  const handleDragLeave = (e: React.DragEvent) => {
    // Reset visual feedback
    if (e.currentTarget instanceof HTMLElement) {
      e.currentTarget.style.borderColor = ''
    }
  }

  const handleDrop = (e: React.DragEvent, targetSection: string) => {
    e.preventDefault()
    e.stopPropagation()
    
    // Reset visual feedback
    if (e.currentTarget instanceof HTMLElement) {
      e.currentTarget.style.borderColor = ''
    }
    
    const dragged = draggedSection || e.dataTransfer.getData('text/plain')
    if (!dragged || dragged === targetSection) {
      setDraggedSection(null)
      return
    }

    const newOrder = [...sectionOrder]
    const draggedIndex = newOrder.indexOf(dragged)
    const targetIndex = newOrder.indexOf(targetSection)
    
    if (draggedIndex === -1 || targetIndex === -1) {
      setDraggedSection(null)
      return
    }
    
    newOrder.splice(draggedIndex, 1)
    newOrder.splice(targetIndex, 0, dragged)
    
    onUpdateTailored({ ...tailored, sectionOrder: newOrder })
    setDraggedSection(null)
    toast.success('Section order updated!')
  }

  const handleToggleHeadlineVisibility = () => {
    onUpdateTailored({ 
      ...tailored, 
      professionalHeadlineVisible: !tailored.professionalHeadlineVisible 
    })
  }

  const handleToggleSummaryVisibility = () => {
    onUpdateTailored({ 
      ...tailored, 
      professionalSummaryVisible: !tailored.professionalSummaryVisible 
    })
  }

  const toggleSection = (section: string) => {
    const newExpanded = new Set(expandedSections)
    if (newExpanded.has(section)) {
      newExpanded.delete(section)
    } else {
      newExpanded.add(section)
    }
    setExpandedSections(newExpanded)
  }

  const isAccepted = (section: string) => acceptedSections.has(section)
  const isExpanded = (section: string) => expandedSections.has(section)

  const handleSummarySave = () => {
    onUpdateTailored({ ...tailored, professionalSummary: summaryText })
    setEditingSummary(false)
  }

  const handleSummaryRemove = () => {
    onUpdateTailored({ ...tailored, professionalSummary: undefined })
    setSummaryText('')
    setEditingSummary(false)
  }

  const handleWorkExpUpdate = (idx: number, updated: WorkExperience) => {
    const newExp = [...tailored.workExperience]
    newExp[idx] = updated
    onUpdateTailored({ ...tailored, workExperience: newExp })
  }

  const handleToggleExperienceVisibility = (idx: number) => {
    const newExp = [...tailored.workExperience]
    newExp[idx] = { ...newExp[idx], visible: !newExp[idx].visible }
    onUpdateTailored({ ...tailored, workExperience: newExp })
  }

  const handleSkillsFormatChange = (format: 'inline' | 'categorized') => {
    onUpdateTailored({ ...tailored, skillsFormat: format })
  }

  const handleSkillsUpdate = (newSkills: Skills) => {
    onUpdateTailored({ ...tailored, skills: newSkills })
  }

  const handleProjectUpdate = (idx: number, updated: Project) => {
    const newProjects = [...tailored.projects]
    newProjects[idx] = updated
    onUpdateTailored({ ...tailored, projects: newProjects })
  }

  const handleImproveSection = async (sectionType: 'headline' | 'summary' | 'skills' | 'workExperience' | 'project', content: any, expIdx?: number) => {
    const apiKey = getApiKey()
    if (!apiKey) {
      toast.error('Please set your Claude API key in Settings')
      return
    }

    const jdKeywords = getJDKeywords()
    setImprovingSection(`${sectionType}-${expIdx ?? ''}`)

    try {
      let improved: any
      
      if (sectionType === 'workExperience' && expIdx !== undefined) {
        // Improve a specific bullet point
        const bullet = content
        improved = await improveSectionWithClaude(apiKey, 'workExperience', bullet, keywords?.jobDescription, jdKeywords)
        const newExp = [...tailored.workExperience]
        newExp[expIdx] = { ...newExp[expIdx], bullets: [...newExp[expIdx].bullets, improved] }
        onUpdateTailored({ ...tailored, workExperience: newExp })
        toast.success('Bullet point improved!')
      } else if (sectionType === 'project' && typeof expIdx === 'number') {
        improved = await improveSectionWithClaude(apiKey, 'project', content, keywords?.jobDescription, jdKeywords)
        handleProjectUpdate(expIdx, improved)
        toast.success('Project improved!')
      } else if (sectionType === 'headline') {
        improved = await improveSectionWithClaude(apiKey, 'headline', content, keywords?.jobDescription, jdKeywords)
        onUpdateTailored({ ...tailored, professionalHeadline: improved })
        toast.success('Headline improved!')
      } else if (sectionType === 'summary') {
        improved = await improveSectionWithClaude(apiKey, 'summary', content, keywords?.jobDescription, jdKeywords)
        onUpdateTailored({ ...tailored, professionalSummary: improved })
        setSummaryText(improved)
        toast.success('Summary improved!')
      } else if (sectionType === 'skills') {
        improved = await improveSectionWithClaude(apiKey, 'skills', content, keywords?.jobDescription, jdKeywords)
        onUpdateTailored({ ...tailored, skills: improved })
        toast.success('Skills improved!')
      }
    } catch (error: any) {
      toast.error(error.message || 'Failed to improve section')
    } finally {
      setImprovingSection(null)
    }
  }

  const SectionHeader = ({ section, title, showImprove = false, onImprove }: { section: string; title: string; showImprove?: boolean; onImprove?: () => void }) => (
    <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg mb-2">
      <h4 className="font-semibold text-gray-800 dark:text-gray-200">{title}</h4>
      <div className="flex items-center gap-2">
        {showImprove && onImprove && (
          <button
            onClick={onImprove}
            disabled={improvingSection === section}
            className="p-1 text-purple-600 hover:bg-purple-50 dark:hover:bg-purple-900/20 rounded transition-colors disabled:opacity-50"
            title="Improve with AI"
          >
            {improvingSection === section ? (
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-purple-600"></div>
            ) : (
              <SparklesIcon className="w-5 h-5" />
            )}
          </button>
        )}
        {isAccepted(section) ? (
          <span className="text-xs text-green-600 dark:text-green-400 font-medium">✓ Accepted</span>
        ) : (
          <>
            <button
              onClick={() => onAcceptSection(section)}
              className="p-1 text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20 rounded transition-colors"
              title="Accept changes"
            >
              <CheckIcon className="w-5 h-5" />
            </button>
            <button
              onClick={() => onRejectSection(section)}
              className="p-1 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded transition-colors"
              title="Reject changes"
            >
              <XMarkIcon className="w-5 h-5" />
            </button>
          </>
        )}
        <button
          onClick={() => toggleSection(section)}
          className="text-xs text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
        >
          {isExpanded(section) ? '▼' : '▶'}
        </button>
      </div>
    </div>
  )

  return (
    <div className="space-y-4">
      <div className="flex justify-end mb-4">
        <button
          onClick={onAcceptAll}
          className="px-4 py-2 gradient-primary text-white rounded-lg font-semibold shadow-lg shadow-indigo-500/50 hover:shadow-xl transition-all duration-200"
        >
          Apply All Changes
        </button>
      </div>

      {/* Professional Headline - Editable with Visibility Toggle */}
      <div 
        className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 cursor-move"
        draggable
        onDragStart={(e) => handleDragStart(e, 'headline')}
        onDragEnd={handleDragEnd}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={(e) => handleDrop(e, 'headline')}
      >
        <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg mb-2">
          <div className="flex items-center gap-3">
            <Bars3Icon className="w-5 h-5 text-gray-400 cursor-move" />
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={tailored.professionalHeadlineVisible !== false}
                onChange={handleToggleHeadlineVisibility}
                className="text-indigo-600 rounded"
              />
              <h4 className="font-semibold text-gray-800 dark:text-gray-200">Professional Headline</h4>
            </label>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => handleImproveSection('headline', tailored.professionalHeadline)}
              disabled={improvingSection === 'headline'}
              className="p-1 text-purple-600 hover:bg-purple-50 dark:hover:bg-purple-900/20 rounded transition-colors disabled:opacity-50"
              title="Improve with AI"
            >
              {improvingSection === 'headline' ? (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-purple-600"></div>
              ) : (
                <SparklesIcon className="w-5 h-5" />
              )}
            </button>
            <button
              onClick={() => toggleSection('headline')}
              className="text-xs text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
            >
              {isExpanded('headline') ? '▼' : '▶'}
            </button>
          </div>
        </div>
        {isExpanded('headline') && (
          <div className="mt-2">
            <input
              type="text"
              value={tailored.professionalHeadline}
              onChange={(e) => onUpdateTailored({ ...tailored, professionalHeadline: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 dark:bg-gray-900 dark:text-gray-100"
              placeholder="Professional headline (≤10 words)"
            />
          </div>
        )}
      </div>

      {/* Professional Summary - Editable with Visibility Toggle */}
      <div 
        className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 cursor-move"
        draggable
        onDragStart={(e) => handleDragStart(e, 'summary')}
        onDragEnd={handleDragEnd}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={(e) => handleDrop(e, 'summary')}
      >
        <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg mb-2">
          <div className="flex items-center gap-3">
            <Bars3Icon className="w-5 h-5 text-gray-400 cursor-move" />
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={tailored.professionalSummaryVisible !== false}
                onChange={handleToggleSummaryVisibility}
                className="text-indigo-600 rounded"
              />
              <h4 className="font-semibold text-gray-800 dark:text-gray-200">Professional Summary</h4>
            </label>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => handleImproveSection('summary', tailored.professionalSummary || '')}
              disabled={improvingSection === 'summary'}
              className="p-1 text-purple-600 hover:bg-purple-50 dark:hover:bg-purple-900/20 rounded transition-colors disabled:opacity-50"
              title="Improve with AI"
            >
              {improvingSection === 'summary' ? (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-purple-600"></div>
              ) : (
                <SparklesIcon className="w-5 h-5" />
              )}
            </button>
            {!editingSummary ? (
              <>
                <button
                  onClick={() => setEditingSummary(true)}
                  className="p-1 text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 rounded transition-colors"
                  title="Edit summary"
                >
                  <PencilIcon className="w-5 h-5" />
                </button>
                {tailored.professionalSummary && (
                  <button
                    onClick={handleSummaryRemove}
                    className="p-1 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded transition-colors"
                    title="Remove summary"
                  >
                    <XMarkIcon className="w-5 h-5" />
                  </button>
                )}
              </>
            ) : (
              <div className="flex gap-2">
                <button
                  onClick={handleSummarySave}
                  className="px-3 py-1 text-sm bg-indigo-600 text-white rounded hover:bg-indigo-700"
                >
                  Save
                </button>
                <button
                  onClick={() => {
                    setSummaryText(tailored.professionalSummary || '')
                    setEditingSummary(false)
                  }}
                  className="px-3 py-1 text-sm border border-gray-300 dark:border-gray-600 rounded hover:bg-gray-50 dark:hover:bg-gray-700"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>
        {editingSummary ? (
          <textarea
            value={summaryText}
            onChange={(e) => setSummaryText(e.target.value)}
            placeholder="Professional summary (≤50 words, active voice, action verbs)"
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 dark:bg-gray-900 dark:text-gray-100"
            rows={3}
          />
        ) : (
          <p className="text-sm text-gray-700 dark:text-gray-300">
            {tailored.professionalSummary || <span className="text-gray-400 italic">No summary (optional)</span>}
          </p>
        )}
      </div>

      {/* Skills - Fully Editable with Drag Handle */}
      <div 
        className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 cursor-move"
        draggable
        onDragStart={(e) => handleDragStart(e, 'skills')}
        onDragEnd={handleDragEnd}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={(e) => handleDrop(e, 'skills')}
      >
        <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg mb-2">
          <div className="flex items-center gap-3">
            <Bars3Icon className="w-5 h-5 text-gray-400 cursor-move" />
            <h4 className="font-semibold text-gray-800 dark:text-gray-200">Skills</h4>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => handleImproveSection('skills', tailored.skills)}
              disabled={improvingSection === 'skills'}
              className="p-1 text-purple-600 hover:bg-purple-50 dark:hover:bg-purple-900/20 rounded transition-colors disabled:opacity-50"
              title="Improve with AI"
            >
              {improvingSection === 'skills' ? (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-purple-600"></div>
              ) : (
                <SparklesIcon className="w-5 h-5" />
              )}
            </button>
            <button
              onClick={() => setEditingSkills(!editingSkills)}
              className="p-1 text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 rounded transition-colors"
              title="Edit skills"
            >
              <PencilIcon className="w-5 h-5" />
            </button>
            <button
              onClick={() => toggleSection('skills')}
              className="text-xs text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
            >
              {isExpanded('skills') ? '▼' : '▶'}
            </button>
          </div>
        </div>
        {isExpanded('skills') && (
          <div className="mt-2 space-y-3">
            <div className="mb-3 flex gap-2">
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="radio"
                  name="skillsFormat"
                  checked={tailored.skillsFormat === 'inline' || !tailored.skillsFormat}
                  onChange={() => handleSkillsFormatChange('inline')}
                  className="text-indigo-600"
                />
                <span>All skills in one line</span>
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="radio"
                  name="skillsFormat"
                  checked={tailored.skillsFormat === 'categorized'}
                  onChange={() => handleSkillsFormatChange('categorized')}
                  className="text-indigo-600"
                />
                <span>Categorized with headings</span>
              </label>
            </div>
            {editingSkills ? (
              <div className="space-y-2">
                {Object.entries(tailored.skills).map(([category, items]) => (
                  <div key={category}>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 capitalize">
                      {category}
                    </label>
                    <input
                      type="text"
                      value={items.join(', ')}
                      onChange={(e) => {
                        const newSkills = { ...tailored.skills }
                        newSkills[category as keyof Skills] = e.target.value.split(',').map(s => s.trim()).filter(Boolean)
                        onUpdateTailored({ ...tailored, skills: newSkills })
                      }}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 dark:bg-gray-900 dark:text-gray-100"
                      placeholder="Comma-separated skills"
                    />
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-sm text-gray-700 dark:text-gray-300">
                {tailored.skillsFormat === 'inline' ? (
                  <p>{Object.values(tailored.skills).flat().join(' • ')}</p>
                ) : (
                  <div className="space-y-1">
                    {Object.entries(tailored.skills).map(([cat, items]) => (
                      items.length > 0 && (
                        <div key={cat}>
                          <span className="font-medium capitalize">{cat}: </span>
                          <span>{items.join(' • ')}</span>
                        </div>
                      )
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Work Experience Section - With Drag Handle */}
      <div 
        className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 cursor-move"
        draggable
        onDragStart={(e) => handleDragStart(e, 'experience')}
        onDragEnd={handleDragEnd}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={(e) => handleDrop(e, 'experience')}
      >
        <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg mb-2">
          <div className="flex items-center gap-3">
            <Bars3Icon className="w-5 h-5 text-gray-400 cursor-move" />
            <h4 className="font-semibold text-gray-800 dark:text-gray-200">Work Experience</h4>
          </div>
        </div>
        {tailored.workExperience.map((exp, idx) => (
          <div key={idx} className="border border-gray-200 dark:border-gray-600 rounded-lg p-3 mb-2">
          <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg mb-2">
            <div className="flex items-center gap-3">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={exp.visible !== false}
                  onChange={() => handleToggleExperienceVisibility(idx)}
                  className="text-indigo-600 rounded"
                />
                <span className="font-semibold text-gray-800 dark:text-gray-200">
                  {exp.title} at {exp.company} {exp.visible === false && <span className="text-gray-400">(Hidden)</span>}
                </span>
              </label>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => toggleSection(`exp-${idx}`)}
                className="text-xs text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
              >
                {isExpanded(`exp-${idx}`) ? '▼' : '▶'}
              </button>
            </div>
          </div>
          {isExpanded(`exp-${idx}`) && (
            <div className="mt-2">
              <WorkExperienceEditor
                experience={exp}
                index={idx}
                onUpdate={handleWorkExpUpdate}
                keywords={keywords ? [...(keywords.hardSkills || []), ...(keywords.verbs || [])] : undefined}
                onImproveBullet={(bulletIdx) => handleImproveSection('workExperience', exp.bullets[bulletIdx], idx)}
              />
              <p className="mt-2 text-xs text-amber-600 dark:text-amber-400">
                ⚠️ Only top 2 most relevant bullets will appear in PDF
              </p>
            </div>
          )}
          </div>
        ))}
      </div>

      {/* Projects Section - With Drag Handle */}
      <div 
        className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 cursor-move"
        draggable
        onDragStart={(e) => handleDragStart(e, 'projects')}
        onDragEnd={handleDragEnd}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={(e) => handleDrop(e, 'projects')}
      >
        <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg mb-2">
          <div className="flex items-center gap-3">
            <Bars3Icon className="w-5 h-5 text-gray-400 cursor-move" />
            <h4 className="font-semibold text-gray-800 dark:text-gray-200">Projects</h4>
          </div>
        </div>
        {tailored.projects.map((proj, idx) => (
          <div key={idx} className="border border-gray-200 dark:border-gray-600 rounded-lg p-3 mb-2">
          <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg mb-2">
            <h4 className="font-semibold text-gray-800 dark:text-gray-200">Project: {proj.name}</h4>
            <div className="flex items-center gap-2">
              <button
                onClick={() => handleImproveSection('project', proj, idx)}
                disabled={improvingSection === `project-${idx}`}
                className="p-1 text-purple-600 hover:bg-purple-50 dark:hover:bg-purple-900/20 rounded transition-colors disabled:opacity-50"
                title="Improve with AI"
              >
                {improvingSection === `project-${idx}` ? (
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-purple-600"></div>
                ) : (
                  <SparklesIcon className="w-5 h-5" />
                )}
              </button>
              <button
                onClick={() => setEditingProjects(editingProjects === idx ? null : idx)}
                className="p-1 text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 rounded transition-colors"
                title="Edit project"
              >
                <PencilIcon className="w-5 h-5" />
              </button>
            </div>
          </div>
          {editingProjects === idx ? (
            <div className="mt-2 space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Project Name</label>
                <input
                  type="text"
                  value={proj.name}
                  onChange={(e) => handleProjectUpdate(idx, { ...proj, name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 dark:bg-gray-900 dark:text-gray-100"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Description</label>
                <textarea
                  value={proj.description}
                  onChange={(e) => handleProjectUpdate(idx, { ...proj, description: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 dark:bg-gray-900 dark:text-gray-100"
                  rows={3}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Bullet Points</label>
                {(proj.bullets || []).map((bullet, bulletIdx) => (
                  <input
                    key={bulletIdx}
                    type="text"
                    value={bullet}
                    onChange={(e) => {
                      const newBullets = [...(proj.bullets || [])]
                      newBullets[bulletIdx] = e.target.value
                      handleProjectUpdate(idx, { ...proj, bullets: newBullets })
                    }}
                    className="w-full mb-2 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 dark:bg-gray-900 dark:text-gray-100"
                    placeholder="Project achievement or feature"
                  />
                ))}
                <button
                  onClick={() => handleProjectUpdate(idx, { ...proj, bullets: [...(proj.bullets || []), ''] })}
                  className="text-sm text-indigo-600 hover:text-indigo-800 dark:text-indigo-400"
                >
                  + Add Bullet
                </button>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">GitHub URL</label>
                  <input
                    type="url"
                    value={proj.githubUrl || ''}
                    onChange={(e) => handleProjectUpdate(idx, { ...proj, githubUrl: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 dark:bg-gray-900 dark:text-gray-100"
                    placeholder="https://github.com/..."
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Live URL</label>
                  <input
                    type="url"
                    value={proj.liveUrl || ''}
                    onChange={(e) => handleProjectUpdate(idx, { ...proj, liveUrl: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 dark:bg-gray-900 dark:text-gray-100"
                    placeholder="https://..."
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className="mt-2 text-sm text-gray-700 dark:text-gray-300">
              <p className="font-medium mb-1">{proj.name}</p>
              <p className="mb-2">{proj.description}</p>
              {proj.bullets && proj.bullets.length > 0 && (
                <ul className="list-disc list-inside mb-2 space-y-1">
                  {proj.bullets.map((bullet, i) => (
                    <li key={i} className="text-xs">{bullet}</li>
                  ))}
                </ul>
              )}
              {(proj.githubUrl || proj.liveUrl) && (
                <div className="flex gap-3 text-xs">
                  {proj.githubUrl && (
                    <a href={proj.githubUrl} target="_blank" rel="noopener noreferrer" className="text-indigo-600 hover:underline dark:text-indigo-400">
                      GitHub
                    </a>
                  )}
                  {proj.liveUrl && (
                    <a href={proj.liveUrl} target="_blank" rel="noopener noreferrer" className="text-indigo-600 hover:underline dark:text-indigo-400">
                      Live Demo
                    </a>
                  )}
                </div>
              )}
            </div>
          )}
          </div>
        ))}
      </div>

      {/* Education Section - With Drag Handle */}
      {tailored.education.length > 0 && (
        <div 
          className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 cursor-move"
          draggable
          onDragStart={(e) => handleDragStart(e, 'education')}
          onDragEnd={handleDragEnd}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={(e) => handleDrop(e, 'education')}
        >
          <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg mb-2">
            <div className="flex items-center gap-3">
              <Bars3Icon className="w-5 h-5 text-gray-400 cursor-move" />
              <h4 className="font-semibold text-gray-800 dark:text-gray-200">Education</h4>
            </div>
            <button
              onClick={() => toggleSection('education')}
              className="text-xs text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
            >
              {isExpanded('education') ? '▼' : '▶'}
            </button>
          </div>
          {isExpanded('education') && (
            <div className="mt-2 space-y-3">
              {tailored.education.map((edu, idx) => (
                <div key={idx} className="text-sm text-gray-700 dark:text-gray-300">
                  <p className="font-medium">{edu.degree}</p>
                  <p className="text-xs">{edu.school} | {edu.location} | {edu.graduationYear}</p>
                  {edu.gpa && <p className="text-xs">GPA: {edu.gpa}</p>}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default ResumeComparison
