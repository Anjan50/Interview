export type ExperienceLevel = 'entry-level' | '1-2 years' | '2+ years'

export interface PersonalInfo {
  name: string
  phone: string
  email: string
  linkedin: string
  github: string
  location: string
}

export interface Skills {
  languages: string[]
  frameworks: string[]
  tools: string[]
  databases: string[]
  cloud: string[]
}

export interface WorkExperience {
  company: string
  location: string
  title: string
  startDate: string
  endDate: string
  bullets: string[]
  visible?: boolean // Toggle visibility for this experience
}

export interface Education {
  degree: string
  school: string
  location: string
  graduationYear: string
  gpa?: string
  achievements: string[]
}

export interface Project {
  name: string
  githubUrl?: string
  liveUrl?: string
  description: string
  bullets: string[]
}

export interface ResumeData {
  personalInfo: PersonalInfo
  experienceLevel: ExperienceLevel
  professionalHeadline: string
  professionalHeadlineVisible?: boolean // Toggle visibility for headline
  professionalSummary?: string
  professionalSummaryVisible?: boolean // Toggle visibility for summary
  skills: Skills
  workExperience: WorkExperience[]
  education: Education[]
  projects: Project[]
  certifications: string[]
  awards: string[]
  resumeLength: '1 page' | '2 pages'
  skillsFormat?: 'inline' | 'categorized' // Inline: all in one line, Categorized: with headings
  sectionOrder?: string[] // Order of sections: ['headline', 'summary', 'skills', 'experience', 'education', 'projects']
}

