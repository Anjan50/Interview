const CLAUDE_API_URL = 'https://api.anthropic.com/v1/messages'
const CLAUDE_API_VERSION = '2023-06-01'

// Anthropic supports direct browser access with a special header
// This allows us to make requests directly from the browser without CORS issues

export interface ClaudeMessage {
  role: 'user' | 'assistant'
  content: string
}

export interface ClaudeResponse {
  content: Array<{
    type: string
    text: string
  }>
  id: string
  model: string
  role: string
  stop_reason: string
  stop_sequence: string | null
  type: string
  usage: {
    input_tokens: number
    output_tokens: number
  }
}

export const validateApiKey = async (apiKey: string): Promise<boolean> => {
  try {
    const response = await fetch(CLAUDE_API_URL, {
      method: 'POST',
      headers: {
        'x-api-key': apiKey,
        'anthropic-version': CLAUDE_API_VERSION,
        'content-type': 'application/json',
        'anthropic-dangerous-direct-browser-access': 'true', // Enable direct browser access
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514', // Latest Claude Sonnet 4 model
        max_tokens: 10,
        messages: [
          {
            role: 'user',
            content: 'Test: Say hello',
          },
        ],
      }),
    })

    if (!response.ok) {
      const errorText = await response.text()
      console.error('API Error Response:', errorText)
      return false
    }

    const data: ClaudeResponse = await response.json()
    return data.content && data.content.length > 0 && !!data.content[0].text
  } catch (error: any) {
    console.error('API validation error:', error)
    
    // Check if it's a CORS error
    if (error.message?.includes('CORS') || error.message?.includes('Failed to fetch')) {
      throw new Error('CORS_ERROR: Cannot connect to Claude API. Please ensure you have the correct headers set.')
    }
    
    return false
  }
}

export const callClaudeAPI = async (
  apiKey: string,
  messages: ClaudeMessage[],
  maxTokens: number = 4096,
  system?: string
): Promise<ClaudeResponse> => {
  try {
    const body: any = {
      model: 'claude-sonnet-4-20250514', // Latest Claude Sonnet 4 model - best for resume parsing
      max_tokens: maxTokens,
      messages: messages.map((msg) => ({
        role: msg.role,
        content: msg.content,
      })),
    }
    
    // Add system message if provided
    if (system) {
      body.system = system
    }
    
    const response = await fetch(CLAUDE_API_URL, {
      method: 'POST',
      headers: {
        'x-api-key': apiKey,
        'anthropic-version': CLAUDE_API_VERSION,
        'content-type': 'application/json',
        'anthropic-dangerous-direct-browser-access': 'true', // Enable direct browser access
      },
      body: JSON.stringify(body),
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      let errorMessage = errorData.error?.message || `API error: ${response.status} ${response.statusText}`
      
      // Provide more specific error messages
      if (response.status === 401) {
        errorMessage = 'Invalid API key. Please check your API key in Settings.'
      } else if (response.status === 429) {
        errorMessage = 'Rate limit exceeded. Please try again in a moment.'
      } else if (response.status === 400) {
        errorMessage = errorData.error?.message || 'Invalid request. Please check your input.'
      } else if (response.status >= 500) {
        errorMessage = 'Claude API server error. Please try again later.'
      }
      
      throw new Error(errorMessage)
    }

    return response.json()
  } catch (error: any) {
    // Check if it's a CORS error
    if (error.message?.includes('CORS') || error.message?.includes('Failed to fetch') || error.name === 'TypeError') {
      throw new Error('CORS_ERROR: Cannot connect to Claude API. Please check your network connection and API key.')
    }
    throw error
  }
}

export const parseResumeWithClaude = async (
  apiKey: string,
  rawResumeText: string
): Promise<any> => {
  const systemPrompt = `You are a JSON parser. Your ONLY job is to output valid JSON. 
- Do NOT use markdown code blocks
- Do NOT add explanations
- Do NOT use backticks
- Output ONLY the raw JSON object starting with { and ending with }
- Ensure all strings are properly escaped
- Ensure all arrays and objects are properly formatted`

  const prompt = `Parse this raw resume text into structured JSON. Extract: personalInfo {name, phone, email, linkedin, github, location}; experienceLevel ('entry-level' | '1-2 years' | '2+ years'); professionalHeadline (e.g. 'Full-Stack Engineer with 4+ years...'); professionalSummary (optional, ≤50 words if exists); skills {languages: [], frameworks: [], tools: [], databases: [], cloud: []}; workExperience: [{company, location, title, startDate, endDate, bullets: []}]; education: [{degree, school, location, graduationYear, gpa?, achievements: []}]; projects: [{name, githubUrl?, liveUrl?, description, bullets: []}]; certifications: []; awards: [].

Output ONLY valid JSON. No markdown, no code blocks, no explanations.`

  const messages: ClaudeMessage[] = [
    {
      role: 'user',
      content: `${prompt}\n\nResume text:\n${rawResumeText}`,
    },
  ]

  const response = await callClaudeAPI(apiKey, messages, 4000, systemPrompt) // Increased tokens for complex resumes
  let responseText = response.content[0].text.trim()

  // Remove markdown code blocks if present
  responseText = responseText.replace(/```json\s*/g, '').replace(/```\s*/g, '').trim()
  
  // Try to extract JSON from response - multiple strategies
  let jsonText = responseText
  
  // Strategy 1: Look for JSON wrapped in markdown code blocks
  const codeBlockMatch = responseText.match(/```(?:json)?\s*(\{[\s\S]*?\})\s*```/)
  if (codeBlockMatch) {
    jsonText = codeBlockMatch[1]
  } else {
    // Strategy 2: Find the first { and last } to extract JSON object
    const firstBrace = responseText.indexOf('{')
    const lastBrace = responseText.lastIndexOf('}')
    if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
      jsonText = responseText.substring(firstBrace, lastBrace + 1)
    } else {
      // Strategy 3: Try to find any JSON-like structure
      const jsonMatch = responseText.match(/\{[\s\S]*\}/)
      if (jsonMatch) {
        jsonText = jsonMatch[0]
      }
    }
  }

  // Clean up common issues
  jsonText = jsonText.trim()
  
  // Remove any leading/trailing whitespace or newlines
  jsonText = jsonText.replace(/^\s+|\s+$/g, '')

  try {
    const parsed = JSON.parse(jsonText)
    
    // Validate that we got a proper object
    if (typeof parsed !== 'object' || parsed === null) {
      throw new Error('Parsed result is not an object')
    }
    
    return parsed
  } catch (error: any) {
    // Log the actual response for debugging
    console.error('JSON Parse Error:', error.message)
    console.error('Response text:', responseText)
    console.error('Extracted JSON:', jsonText.substring(0, 500)) // First 500 chars
    
    throw new Error(`Failed to parse JSON from Claude response. The AI may have returned invalid JSON. Please try again. Error: ${error.message}`)
  }
}

export const extractJDKeywords = async (
  apiKey: string,
  jobDescription: string
): Promise<any> => {
  const systemPrompt = 'You are a JSON parser. Output ONLY valid JSON, no markdown, no code blocks, no explanations, just the JSON object.'
  const prompt = `Extract key keywords from this job description for a software engineer role. Categorize: hardSkills (e.g. React, AWS), softSkills (e.g. led teams), verbs (e.g. optimized), domains (e.g. e-commerce). Output JSON: {hardSkills: [], softSkills: [], verbs: [], domains: []}.`

  const messages: ClaudeMessage[] = [
    {
      role: 'user',
      content: `${prompt}\n\nJob Description:\n${jobDescription}`,
    },
  ]

  const response = await callClaudeAPI(apiKey, messages, 2000)
  const responseText = response.content[0].text.trim()

  // Try to extract JSON from response
  let jsonText = responseText
  const jsonMatch = responseText.match(/\{[\s\S]*\}/)
  if (jsonMatch) {
    jsonText = jsonMatch[0]
  }

  try {
    return JSON.parse(jsonText)
  } catch (error) {
    throw new Error('Failed to parse JSON from Claude response')
  }
}

export const tailorResumeWithClaude = async (
  apiKey: string,
  resumeData: any,
  keywords: any
): Promise<any> => {
  const systemPrompt = 'You are a JSON parser. Output ONLY valid JSON, no markdown, no code blocks, no explanations, just the JSON object.'
  const prompt = `Tailor this software engineer resume to match the job description keywords. CRITICAL: Make descriptions match the job role even if you need to adapt/embellish - the goal is to get an interview. 

Requirements:
1. Professional Headline (≤10 words, start with role, match JD tone exactly)
2. Professional Summary (≤50 words, active voice, action verbs, explain perfect fit for THIS specific role)
3. Skills: Reorder/prioritize JD matches first, keep all skills but prioritize matches
4. Work Experience: For EACH job, keep ONLY the 1-2 MOST RELEVANT bullets that match JD keywords. Rewrite bullets to weave in JD keywords naturally. Format: 'Action verb + keyword + quantifiable outcome'. If original bullets don't match JD, adapt them creatively to match the role - prioritize getting interview over strict accuracy.
5. Projects: Emphasize relevant ones, add links if missing
6. Optimize for ATS: Use full terms (e.g. "Amazon Web Services" not "AWS"), match JD terminology exactly
7. Enforce page limit based on experienceLevel
8. Follow standard resume format: Name centered, contact centered with clickable links, headline centered, then summary (if exists), skills, experience, education, projects

Output tailored JSON in same structure as input. Include professionalSummary field if not present.`

  const messages: ClaudeMessage[] = [
    {
      role: 'user',
      content: `${prompt}\n\nInput resume JSON:\n${JSON.stringify(resumeData, null, 2)}\n\nKeywords:\n${JSON.stringify(keywords, null, 2)}`,
    },
  ]

  const response = await callClaudeAPI(apiKey, messages, 4000)
  const responseText = response.content[0].text.trim()

  // Try to extract JSON from response
  let jsonText = responseText
  const jsonMatch = responseText.match(/\{[\s\S]*\}/)
  if (jsonMatch) {
    jsonText = jsonMatch[0]
  }

  try {
    return JSON.parse(jsonText)
  } catch (error) {
    throw new Error('Failed to parse JSON from Claude response')
  }
}

// Improve a specific section with AI
export const improveSectionWithClaude = async (
  apiKey: string,
  sectionType: 'headline' | 'summary' | 'skills' | 'workExperience' | 'project' | 'education',
  currentContent: any,
  jobDescription?: string,
  keywords?: any
): Promise<any> => {
  const prompts: Record<string, string> = {
    headline: `Improve this professional headline to be more impactful and match the job description. Make it concise (≤10 words), start with the role, and emphasize key strengths. Output ONLY the improved headline text, no JSON, no markdown, just the text.`,
    summary: `Improve this professional summary to be more compelling and match the job description. Make it concise (≤50 words), use active voice and action verbs, explain why you're a good fit. Output ONLY the improved summary text, no JSON, no markdown, just the text.`,
    skills: `Improve and optimize these skills to better match the job description. Reorder to prioritize relevant skills first. Output ONLY valid JSON: {languages: [], frameworks: [], tools: [], databases: [], cloud: []}, no markdown, no code blocks.`,
    workExperience: `Improve this work experience bullet point to be more impactful and match the job description. Use the format: "Action verb + what you did + quantifiable result/impact". Make it concise and achievement-focused. Output ONLY the improved bullet text, no JSON, no markdown, just the text.`,
    project: `Improve this project description to be more detailed and impressive. Add technical details, impact, and relevance to the job description. Output ONLY valid JSON: {name: string, description: string, bullets: string[], githubUrl?: string, liveUrl?: string}, no markdown, no code blocks.`,
    education: `Improve this education entry to be more detailed and highlight relevant achievements. Output ONLY valid JSON: {degree: string, school: string, location: string, graduationYear: string, gpa?: string, achievements: string[]}, no markdown, no code blocks.`,
  }

  const prompt = prompts[sectionType]
  let content = ''

  if (sectionType === 'workExperience') {
    content = `Current bullet: ${currentContent}\n\nJob Description: ${jobDescription || 'N/A'}\n\nKeywords: ${keywords ? JSON.stringify(keywords) : 'N/A'}`
  } else if (sectionType === 'project') {
    content = `Current project: ${JSON.stringify(currentContent, null, 2)}\n\nJob Description: ${jobDescription || 'N/A'}\n\nKeywords: ${keywords ? JSON.stringify(keywords) : 'N/A'}`
  } else if (sectionType === 'skills') {
    content = `Current skills: ${JSON.stringify(currentContent, null, 2)}\n\nJob Description: ${jobDescription || 'N/A'}\n\nKeywords: ${keywords ? JSON.stringify(keywords) : 'N/A'}`
  } else {
    content = `Current content: ${currentContent}\n\nJob Description: ${jobDescription || 'N/A'}\n\nKeywords: ${keywords ? JSON.stringify(keywords) : 'N/A'}`
  }

  const messages: ClaudeMessage[] = [
    {
      role: 'user',
      content: `${prompt}\n\n${content}`,
    },
  ]

  const response = await callClaudeAPI(apiKey, messages, 2000)
  const responseText = response.content[0].text.trim()

  // For JSON responses, parse it
  if (sectionType === 'skills' || sectionType === 'project' || sectionType === 'education') {
    let jsonText = responseText
    const jsonMatch = responseText.match(/\{[\s\S]*\}/)
    if (jsonMatch) {
      jsonText = jsonMatch[0]
    }
    try {
      return JSON.parse(jsonText)
    } catch (error) {
      throw new Error('Failed to parse JSON from Claude response')
    }
  }

  // For text responses, return as-is
  return responseText
}
