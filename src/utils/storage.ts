import { ResumeData } from '../types/resume'

const STORAGE_KEYS = {
  RESUME_DATA: 'userResumeData',
  CURRENT_STEP: 'currentStep',
  CLAUDE_API_KEY: 'claudeApiKey',
  JD_KEYWORDS: 'currentJDKeywords',
  TAILORED_RESUME: 'tailoredResume',
} as const

export const saveResumeData = (data: ResumeData): void => {
  localStorage.setItem(STORAGE_KEYS.RESUME_DATA, JSON.stringify(data))
}

export const getResumeData = (): ResumeData | null => {
  const data = localStorage.getItem(STORAGE_KEYS.RESUME_DATA)
  return data ? JSON.parse(data) : null
}

export const saveCurrentStep = (step: number): void => {
  localStorage.setItem(STORAGE_KEYS.CURRENT_STEP, step.toString())
}

export const getCurrentStep = (): number => {
  const step = localStorage.getItem(STORAGE_KEYS.CURRENT_STEP)
  return step ? parseInt(step, 10) : 0
}

export const getApiKey = (): string | null => {
  return localStorage.getItem(STORAGE_KEYS.CLAUDE_API_KEY)
}

export const saveApiKey = (key: string): void => {
  localStorage.setItem(STORAGE_KEYS.CLAUDE_API_KEY, key)
}

export const removeApiKey = (): void => {
  localStorage.removeItem(STORAGE_KEYS.CLAUDE_API_KEY)
}

export interface JDKeywords {
  hardSkills: string[]
  softSkills: string[]
  verbs: string[]
  domains: string[]
}

export const saveJDKeywords = (keywords: JDKeywords): void => {
  localStorage.setItem(STORAGE_KEYS.JD_KEYWORDS, JSON.stringify(keywords))
}

export const getJDKeywords = (): JDKeywords | null => {
  const data = localStorage.getItem(STORAGE_KEYS.JD_KEYWORDS)
  return data ? JSON.parse(data) : null
}

export const saveTailoredResume = (data: ResumeData): void => {
  localStorage.setItem(STORAGE_KEYS.TAILORED_RESUME, JSON.stringify(data))
}

export const getTailoredResume = (): ResumeData | null => {
  const data = localStorage.getItem(STORAGE_KEYS.TAILORED_RESUME)
  return data ? JSON.parse(data) : null
}

export const getDarkMode = (): boolean => {
  const dark = localStorage.getItem('darkMode')
  return dark === 'true'
}

export const setDarkMode = (enabled: boolean): void => {
  localStorage.setItem('darkMode', enabled.toString())
}

export const clearAllData = (): void => {
  localStorage.clear()
}
