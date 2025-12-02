import { useState, useEffect } from 'react'
import { pdf } from '@react-pdf/renderer'
import { saveCurrentStep, getTailoredResume, getResumeData } from '../utils/storage'
import { ResumeData } from '../types/resume'
import { OnePageTemplate, TwoPageTemplate } from '../components/PDFTemplates'
import { Dialog } from '@headlessui/react'
import { ArrowDownTrayIcon, EyeIcon } from '@heroicons/react/24/outline'
import confetti from 'canvas-confetti'
import { toast } from 'sonner'

const Step4 = () => {
  const [resumeData, setResumeData] = useState<ResumeData | null>(null)
  const [isGenerating, setIsGenerating] = useState(false)
  const [showPreview, setShowPreview] = useState(false)
  const [pdfBlob, setPdfBlob] = useState<Blob | null>(null)

  useEffect(() => {
    saveCurrentStep(3)
    
    // Load tailored resume, fallback to original
    const tailored = getTailoredResume()
    const original = getResumeData()
    setResumeData(tailored || original)
  }, [])

  const generatePDF = async () => {
    if (!resumeData) {
      toast.error('No resume data found. Please complete previous steps.')
      return
    }

    setIsGenerating(true)
    try {
      const Template = resumeData.resumeLength === '1 page' ? OnePageTemplate : TwoPageTemplate
      const doc = <Template data={resumeData} />
      const asPdf = pdf(doc)
      const blob = await asPdf.toBlob()
      setPdfBlob(blob)
      setShowPreview(true)
      toast.success('PDF generated successfully!')
    } catch (error) {
      console.error('PDF generation error:', error)
      toast.error('Failed to generate PDF. Please try again.')
    } finally {
      setIsGenerating(false)
    }
  }

  const downloadPDF = () => {
    if (!pdfBlob || !resumeData) return

    const url = URL.createObjectURL(pdfBlob)
    const link = document.createElement('a')
    link.href = url
    
    // Generate filename: Firstname_Lastname_Position_Company.pdf
    const name = resumeData.personalInfo.name.split(' ')
    const firstName = name[0] || 'Resume'
    const lastName = name.slice(1).join('_') || ''
    const position = resumeData.workExperience[0]?.title?.replace(/\s+/g, '_') || 'Resume'
    const company = resumeData.workExperience[0]?.company?.replace(/\s+/g, '_') || ''
    const filename = `${firstName}_${lastName}_${position}_${company}.pdf`.replace(/_{2,}/g, '_')
    
    link.download = filename
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)

    // Confetti celebration!
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 }
    })

    toast.success('PDF downloaded successfully! 🎉')
  }

  if (!resumeData) {
    return (
      <div className="glass rounded-2xl p-8 shadow-xl">
        <p className="text-gray-600 dark:text-gray-400 text-center">
          No resume data found. Please complete previous steps first.
        </p>
      </div>
    )
  }

  return (
    <div className="glass rounded-2xl p-8 shadow-xl">
      <h2 className="text-3xl font-bold mb-6 gradient-primary bg-clip-text text-transparent">
        Step 4: Download PDF
      </h2>
      <p className="text-gray-600 dark:text-gray-400 mb-6">
        Generate and download your tailored resume as a professional PDF document.
        <br />
        <span className="text-sm">
          Template: <strong>{resumeData.resumeLength}</strong> | Experience Level: <strong>{resumeData.experienceLevel}</strong>
        </span>
      </p>

      <div className="flex flex-col sm:flex-row gap-4">
        <button
          onClick={generatePDF}
          disabled={isGenerating}
          className="flex-1 py-4 gradient-primary text-white rounded-lg font-semibold text-lg shadow-lg shadow-indigo-500/50 hover:shadow-xl hover:shadow-indigo-500/60 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {isGenerating ? (
            <>
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
              Generating PDF...
            </>
          ) : (
            <>
              <ArrowDownTrayIcon className="w-5 h-5" />
              Generate & Download PDF
            </>
          )}
        </button>
        {pdfBlob && (
          <button
            onClick={() => setShowPreview(true)}
            className="px-6 py-4 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors flex items-center justify-center gap-2"
          >
            <EyeIcon className="w-5 h-5" />
            Preview
          </button>
        )}
      </div>

      {/* PDF Preview Modal */}
      <Dialog open={showPreview} onClose={() => setShowPreview(false)} className="relative z-50">
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" aria-hidden="true" />
        <div className="fixed inset-0 flex items-center justify-center p-4">
          <Dialog.Panel className="glass dark:bg-gray-800/90 rounded-2xl p-6 shadow-xl max-w-4xl w-full max-h-[90vh] overflow-auto">
            <div className="flex justify-between items-center mb-4">
              <Dialog.Title className="text-2xl font-bold gradient-primary bg-clip-text text-transparent">
                PDF Preview
              </Dialog.Title>
              <div className="flex gap-2">
                <button
                  onClick={downloadPDF}
                  className="px-4 py-2 gradient-primary text-white rounded-lg font-semibold shadow-lg shadow-indigo-500/50 hover:shadow-xl transition-all duration-200 flex items-center gap-2"
                >
                  <ArrowDownTrayIcon className="w-5 h-5" />
                  Download
                </button>
                <button
                  onClick={() => setShowPreview(false)}
                  className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
            {pdfBlob && (
              <iframe
                src={URL.createObjectURL(pdfBlob)}
                className="w-full h-[70vh] border border-gray-300 dark:border-gray-600 rounded-lg"
                title="PDF Preview"
              />
            )}
          </Dialog.Panel>
        </div>
      </Dialog>
    </div>
  )
}

export default Step4
