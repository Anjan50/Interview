import { Document, Page, Text, View, StyleSheet } from '@react-pdf/renderer'
import { ResumeData } from '../types/resume'

const styles = StyleSheet.create({
  page: {
    padding: 36, // Reduced from 54 (0.5in instead of 0.75in)
    fontFamily: 'Helvetica',
    fontSize: 10,
    lineHeight: 1.15,
    color: '#000000',
  },
  header: {
    textAlign: 'center',
    marginBottom: 8,
  },
  name: {
    fontSize: 20, // Reduced from 28
    fontWeight: 'bold',
    marginBottom: 4,
    textAlign: 'center',
  },
  contact: {
    fontSize: 9, // Reduced from 10
    color: '#666666',
    marginBottom: 8,
    textAlign: 'center',
  },
  contactLink: {
    color: '#0066cc',
    textDecoration: 'none',
  },
  section: {
    marginTop: 0, // No space between sections
    marginBottom: 0, // No space between sections
  },
  sectionHeader: {
    fontSize: 11,
    fontWeight: 'bold', // Section titles are bold
    textTransform: 'uppercase',
    borderBottom: '1pt solid #000000',
    paddingBottom: 1,
    marginBottom: 2,
    marginTop: 2, // Minimal top margin for section headers
  },
  headline: {
    fontSize: 12,
    fontWeight: 'bold',
    marginBottom: 6,
    marginTop: 2,
    textAlign: 'center',
  },
  summary: {
    marginBottom: 6,
    textAlign: 'justify',
    fontSize: 10,
  },
  workItem: {
    marginBottom: 3, // Reduced from 6
  },
  workHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 2,
  },
  workTitle: {
    fontWeight: 'bold',
    fontSize: 10,
  },
  workCompany: {
    fontSize: 9,
    fontStyle: 'italic', // Company name and location in italic
  },
  workDates: {
    fontSize: 9,
    color: '#666666',
  },
  bullet: {
    marginLeft: 10,
    marginBottom: 2,
    fontSize: 9,
    textAlign: 'justify',
  },
  bulletText: {
    marginLeft: 4,
  },
  skillsInline: {
    fontSize: 9,
    marginBottom: 4,
  },
  skillsCategorized: {
    marginBottom: 3,
  },
  skillCategory: {
    marginBottom: 2,
  },
  skillLabel: {
    fontWeight: 'bold',
    fontSize: 9,
    display: 'inline',
  },
  skillItems: {
    fontSize: 9,
    display: 'inline',
  },
  projectItem: {
    marginBottom: 3, // Reduced from 4
  },
  projectDescription: {
    fontSize: 9, // Same as job description (workCompany size)
    marginTop: 1,
    marginBottom: 2,
    textAlign: 'justify',
  },
  projectBullets: {
    marginTop: 1,
    marginLeft: 8,
  },
  projectName: {
    fontWeight: 'bold',
    fontSize: 10, // Same as job role title
    color: '#000000', // Black color
  },
  projectLink: {
    color: '#000000', // Plain text, not blue
    fontSize: 8,
    marginTop: 1,
  },
  educationItem: {
    marginBottom: 4,
  },
  educationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
})

const formatContact = (data: ResumeData) => {
  const parts: string[] = []
  if (data.personalInfo.phone) parts.push(data.personalInfo.phone)
  if (data.personalInfo.email) parts.push(data.personalInfo.email)
  if (data.personalInfo.linkedin) {
    // Remove http/https and just show the username/url
    const linkedin = data.personalInfo.linkedin.replace(/^https?:\/\//, '').replace(/^www\./, '')
    parts.push(linkedin)
  }
  if (data.personalInfo.github) {
    // Remove http/https and just show the username/url
    const github = data.personalInfo.github.replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/^github\.com\//, '')
    parts.push(github)
  }
  if (data.personalInfo.location) parts.push(data.personalInfo.location)
  
  return parts.join(' • ')
}

const formatSkills = (data: ResumeData) => {
  const skillsFormat = data.skillsFormat || 'inline'
  
  if (skillsFormat === 'inline') {
    // All skills in one line
    const allSkills: string[] = []
    Object.values(data.skills).forEach(category => {
      allSkills.push(...category)
    })
    return <Text style={styles.skillsInline}>{allSkills.join(' • ')}</Text>
  } else {
    // Categorized with headings inline
    return (
      <View>
        {Object.entries(data.skills).map(([category, items]) => (
          items.length > 0 && (
            <View key={category} style={styles.skillCategory}>
              <Text style={styles.skillsCategorized}>
                <Text style={styles.skillLabel}>{category.charAt(0).toUpperCase() + category.slice(1)}: </Text>
                <Text style={styles.skillItems}>{items.join(' • ')}</Text>
              </Text>
            </View>
          )
        ))}
      </View>
    )
  }
}

const OnePageTemplate = ({ data }: { data: ResumeData }) => (
  <Document>
    <Page size="LETTER" style={styles.page}>
      {/* Name and Contact - Centered */}
      <View style={styles.header}>
        <Text style={styles.name}>{data.personalInfo.name}</Text>
        <Text style={styles.contact}>
          {formatContact(data)}
        </Text>
      </View>

      {/* Professional Headline - Centered */}
      {data.professionalHeadline && data.professionalHeadlineVisible !== false && (
        <Text style={styles.headline}>{data.professionalHeadline}</Text>
      )}

      {/* Professional Summary - Optional */}
      {data.professionalSummary && data.professionalSummaryVisible !== false && (
        <View style={styles.section}>
          <Text style={styles.sectionHeader}>Professional Summary</Text>
          <Text style={styles.summary}>{data.professionalSummary}</Text>
        </View>
      )}

      {/* Skills */}
      <View style={styles.section}>
        <Text style={styles.sectionHeader}>Skills</Text>
        {formatSkills(data)}
      </View>

      {/* Work Experience - Limit to 1-2 most relevant bullets */}
      <View style={styles.section}>
        <Text style={styles.sectionHeader}>Experience</Text>
        {data.workExperience
          .filter(exp => exp.visible !== false) // Show if visible is not explicitly false
          .map((exp, idx) => (
            <View key={idx} style={styles.workItem}>
              <View style={styles.workHeader}>
                <View>
                  <Text style={styles.workTitle}>{exp.title}</Text>
                  <Text style={styles.workCompany}>{exp.company} | {exp.location}</Text>
                </View>
                <Text style={styles.workDates}>{exp.startDate} - {exp.endDate}</Text>
              </View>
              {/* Show only first 1-2 bullets (most relevant) - prioritize for interview */}
              {exp.bullets.slice(0, Math.min(2, exp.bullets.length)).map((bullet, i) => (
                <View key={i} style={styles.bullet}>
                  <Text style={styles.bulletText}>• {bullet}</Text>
                </View>
              ))}
            </View>
          ))}
      </View>

      {/* Education */}
      {data.education.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionHeader}>Education</Text>
          {data.education.map((edu, idx) => (
            <View key={idx} style={styles.educationItem}>
              <View style={styles.educationHeader}>
                <Text style={styles.workTitle}>{edu.degree}</Text>
                <Text style={styles.workDates}>{edu.graduationYear}</Text>
              </View>
              <Text style={styles.workCompany}>{edu.school} | {edu.location}</Text>
            </View>
          ))}
        </View>
      )}

      {/* Projects - More detailed with bullets */}
      {data.projects.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionHeader}>Projects</Text>
          {data.projects.map((proj, idx) => (
            <View key={idx} style={styles.projectItem}>
              <Text style={styles.projectName}>{proj.name}</Text>
              {proj.description && (
                <Text style={styles.projectDescription}>{proj.description}</Text>
              )}
              {proj.bullets && proj.bullets.length > 0 && (
                <View style={styles.projectBullets}>
                  {proj.bullets.map((bullet, i) => (
                    <Text key={i} style={styles.bulletText}>• {bullet}</Text>
                  ))}
                </View>
              )}
              {/* Links removed - just show URLs as plain text if needed */}
              {(proj.githubUrl || proj.liveUrl) && (
                <View style={{ marginTop: 2 }}>
                  {proj.githubUrl && (
                    <Text style={styles.projectLink}>
                      {proj.githubUrl.replace(/^https?:\/\//, '')}
                    </Text>
                  )}
                  {proj.liveUrl && (
                    <Text style={styles.projectLink}>
                      {proj.liveUrl.replace(/^https?:\/\//, '')}
                    </Text>
                  )}
                </View>
              )}
            </View>
          ))}
        </View>
      )}
    </Page>
  </Document>
)

const TwoPageTemplate = ({ data }: { data: ResumeData }) => (
  <Document>
    <Page size="LETTER" style={styles.page}>
      {/* Name and Contact - Centered */}
      <View style={styles.header}>
        <Text style={styles.name}>{data.personalInfo.name}</Text>
        <Text style={styles.contact}>
          {formatContact(data)}
        </Text>
      </View>

      {/* Professional Headline - Centered */}
      {data.professionalHeadline && data.professionalHeadlineVisible !== false && (
        <Text style={styles.headline}>{data.professionalHeadline}</Text>
      )}

      {/* Professional Summary - Optional */}
      {data.professionalSummary && data.professionalSummaryVisible !== false && (
        <View style={styles.section}>
          <Text style={styles.sectionHeader}>Professional Summary</Text>
          <Text style={styles.summary}>{data.professionalSummary}</Text>
        </View>
      )}

      {/* Skills */}
      <View style={styles.section}>
        <Text style={styles.sectionHeader}>Skills</Text>
        {formatSkills(data)}
      </View>

      {/* Work Experience - Limit to 1-2 most relevant bullets */}
      <View style={styles.section}>
        <Text style={styles.sectionHeader}>Experience</Text>
        {data.workExperience
          .filter(exp => exp.visible !== false) // Show if visible is not explicitly false
          .map((exp, idx) => (
            <View key={idx} style={styles.workItem}>
              <View style={styles.workHeader}>
                <View>
                  <Text style={styles.workTitle}>{exp.title}</Text>
                  <Text style={styles.workCompany}>{exp.company} | {exp.location}</Text>
                </View>
                <Text style={styles.workDates}>{exp.startDate} - {exp.endDate}</Text>
              </View>
              {/* Show only first 1-2 bullets (most relevant) - prioritize for interview */}
              {exp.bullets.slice(0, Math.min(2, exp.bullets.length)).map((bullet, i) => (
                <View key={i} style={styles.bullet}>
                  <Text style={styles.bulletText}>• {bullet}</Text>
                </View>
              ))}
            </View>
          ))}
      </View>
    </Page>
    <Page size="LETTER" style={styles.page}>
      {/* Education */}
      {data.education.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionHeader}>Education</Text>
          {data.education.map((edu, idx) => (
            <View key={idx} style={styles.educationItem}>
              <View style={styles.educationHeader}>
                <Text style={styles.workTitle}>{edu.degree}</Text>
                <Text style={styles.workDates}>{edu.graduationYear}</Text>
              </View>
              <Text style={styles.workCompany}>{edu.school} | {edu.location}</Text>
              {edu.gpa && <Text style={styles.workDates}>GPA: {edu.gpa}</Text>}
            </View>
          ))}
        </View>
      )}

      {/* Projects */}
      {data.projects.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionHeader}>Projects</Text>
          {data.projects.map((proj, idx) => (
            <View key={idx} style={styles.projectItem}>
              <Text style={styles.projectName}>{proj.name}</Text>
              <Text style={styles.bulletText}>{proj.description}</Text>
              {proj.githubUrl && (
                <Text style={styles.projectLink}>
                  {proj.githubUrl.replace(/^https?:\/\//, '').replace(/^www\./, '')}
                </Text>
              )}
              {proj.liveUrl && (
                <Text style={styles.projectLink}>
                  {proj.liveUrl.replace(/^https?:\/\//, '').replace(/^www\./, '')}
                </Text>
              )}
            </View>
          ))}
        </View>
      )}

      {/* Certifications */}
      {data.certifications.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionHeader}>Certifications</Text>
          {data.certifications.map((cert, idx) => (
            <Text key={idx} style={styles.bulletText}>• {cert}</Text>
          ))}
        </View>
      )}

      {/* Awards */}
      {data.awards.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionHeader}>Awards</Text>
          {data.awards.map((award, idx) => (
            <Text key={idx} style={styles.bulletText}>• {award}</Text>
          ))}
        </View>
      )}
    </Page>
  </Document>
)

export { OnePageTemplate, TwoPageTemplate }
