import { ResumeData, ExperienceLevel } from '../types/resume'

// Simulated parsing function - extracts structured data from raw resume text
export const parseResume = (rawText: string): ResumeData => {
  const text = rawText.toLowerCase()
  
  // Extract name (usually first line or after "name:")
  const nameMatch = rawText.match(/(?:^|\n)(?:name[:\s]*)?([A-Z][a-z]+(?:\s+[A-Z][a-z]+)+)/m)
  const name = nameMatch ? nameMatch[1].trim() : 'John Doe'
  
  // Extract email
  const emailMatch = rawText.match(/([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/i)
  const email = emailMatch ? emailMatch[1] : ''
  
  // Extract phone
  const phoneMatch = rawText.match(/(\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/)
  const phone = phoneMatch ? phoneMatch[0] : ''
  
  // Extract LinkedIn
  const linkedinMatch = rawText.match(/(?:linkedin|linkedin\.com\/in\/)[:\s]*([a-zA-Z0-9-]+)/i)
  const linkedin = linkedinMatch ? `linkedin.com/in/${linkedinMatch[1]}` : ''
  
  // Extract GitHub
  const githubMatch = rawText.match(/(?:github|github\.com\/)[:\s]*([a-zA-Z0-9-]+)/i)
  const github = githubMatch ? `github.com/${githubMatch[1]}` : ''
  
  // Extract location
  const locationMatch = rawText.match(/(?:location|address)[:\s]*([A-Z][a-z]+(?:\s*,\s*[A-Z]{2})?)/i)
  const location = locationMatch ? locationMatch[1].trim() : ''
  
  // Detect experience level based on keywords and years mentioned
  let experienceLevel: ExperienceLevel = 'entry-level'
  const yearsMatch = rawText.match(/(\d+)\+?\s*years?/i)
  if (yearsMatch) {
    const years = parseInt(yearsMatch[1])
    if (years >= 2) {
      experienceLevel = '2+ years'
    } else if (years >= 1) {
      experienceLevel = '1-2 years'
    }
  } else if (text.includes('senior') || text.includes('lead') || text.includes('principal')) {
    experienceLevel = '2+ years'
  } else if (text.includes('junior') || text.includes('entry') || text.includes('intern')) {
    experienceLevel = 'entry-level'
  }
  
  // Extract professional headline
  const headlineMatch = rawText.match(/(?:^|\n)([A-Z][^.\n]{20,100})/m)
  const professionalHeadline = headlineMatch ? headlineMatch[1].trim() : 'Software Engineer'
  
  // Extract skills (common tech keywords)
  const languages = extractKeywords(rawText, ['javascript', 'typescript', 'python', 'java', 'c++', 'c#', 'go', 'rust', 'php', 'ruby', 'swift', 'kotlin'])
  const frameworks = extractKeywords(rawText, ['react', 'vue', 'angular', 'node', 'express', 'django', 'flask', 'spring', 'next', 'nuxt', 'svelte'])
  const tools = extractKeywords(rawText, ['git', 'docker', 'kubernetes', 'jenkins', 'webpack', 'vite', 'npm', 'yarn', 'figma', 'jira'])
  const databases = extractKeywords(rawText, ['mysql', 'postgresql', 'mongodb', 'redis', 'sqlite', 'oracle', 'dynamodb', 'cassandra'])
  const cloud = extractKeywords(rawText, ['aws', 'azure', 'gcp', 'google cloud', 'heroku', 'vercel', 'netlify'])
  
  // Extract work experience (simplified - looks for company names and job titles)
  const workExperience = extractWorkExperience(rawText)
  
  // Extract education
  const education = extractEducation(rawText)
  
  // Extract projects
  const projects = extractProjects(rawText)
  
  // Extract certifications
  const certifications = extractListItems(rawText, ['certification', 'certified', 'certificate'])
  
  // Extract awards
  const awards = extractListItems(rawText, ['award', 'honor', 'achievement', 'recognition'])
  
  return {
    personalInfo: {
      name,
      phone,
      email,
      linkedin,
      github,
      location,
    },
    experienceLevel,
    professionalHeadline,
    skills: {
      languages,
      frameworks,
      tools,
      databases,
      cloud,
    },
    workExperience,
    education,
    projects,
    certifications,
    awards,
    resumeLength: experienceLevel === 'entry-level' ? '1 page' : '2 pages',
  }
}

function extractKeywords(text: string, keywords: string[]): string[] {
  const found: string[] = []
  const lowerText = text.toLowerCase()
  keywords.forEach(keyword => {
    if (lowerText.includes(keyword.toLowerCase())) {
      found.push(keyword.charAt(0).toUpperCase() + keyword.slice(1))
    }
  })
  return found
}

function extractWorkExperience(text: string): any[] {
  const experiences: any[] = []
  // Simple extraction - looks for patterns like "Company Name - Job Title"
  const lines = text.split('\n')
  let currentExp: any = null
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim()
    if (line.length > 0 && !line.match(/^[•\-\*]/)) {
      // Potential company/title line
      const companyMatch = line.match(/([A-Z][a-zA-Z\s&]+(?:Inc|LLC|Corp|Ltd)?)/)
      if (companyMatch && !currentExp) {
        currentExp = {
          company: companyMatch[1].trim(),
          location: '',
          title: '',
          startDate: '',
          endDate: '',
          bullets: [],
        }
      } else if (currentExp && line.match(/\d{4}/)) {
        // Date line
        const dates = line.match(/(\d{4})/g)
        if (dates && dates.length >= 1) {
          currentExp.startDate = dates[0]
          currentExp.endDate = dates[1] || 'Present'
        }
        if (experiences.length < 3) {
          experiences.push(currentExp)
        }
        currentExp = null
      }
    } else if (currentExp && line.match(/^[•\-\*]/)) {
      currentExp.bullets.push(line.replace(/^[•\-\*]\s*/, ''))
    }
  }
  
  // If we didn't find much, create a sample
  if (experiences.length === 0) {
    experiences.push({
      company: 'Company Name',
      location: 'City, State',
      title: 'Job Title',
      startDate: '2020',
      endDate: 'Present',
      bullets: ['Achievement or responsibility 1', 'Achievement or responsibility 2'],
    })
  }
  
  return experiences
}

function extractEducation(text: string): any[] {
  const education: any[] = []
  const degreeMatch = text.match(/(bachelor|master|phd|doctorate|bs|ba|ms|ma|ph\.?d\.?)[\s\w]*degree/i)
  if (degreeMatch) {
    education.push({
      degree: 'Bachelor of Science',
      school: 'University Name',
      location: 'City, State',
      graduationYear: '2020',
      gpa: '',
      achievements: [],
    })
  }
  
  if (education.length === 0) {
    education.push({
      degree: 'Degree',
      school: 'School Name',
      location: 'City, State',
      graduationYear: '2020',
      gpa: '',
      achievements: [],
    })
  }
  
  return education
}

function extractProjects(text: string): any[] {
  const projects: any[] = []
  const projectKeywords = ['project', 'application', 'app', 'website', 'system']
  
  // Simple extraction - look for project-like sections
  if (text.toLowerCase().includes('project')) {
    projects.push({
      name: 'Project Name',
      githubUrl: '',
      liveUrl: '',
      description: 'Project description',
      bullets: ['Feature 1', 'Feature 2'],
    })
  }
  
  return projects
}

function extractListItems(text: string, keywords: string[]): string[] {
  const items: string[] = []
  const lowerText = text.toLowerCase()
  
  keywords.forEach(keyword => {
    if (lowerText.includes(keyword)) {
      items.push(`Sample ${keyword}`)
    }
  })
  
  return items
}

