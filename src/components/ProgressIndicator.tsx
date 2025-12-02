import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { getCurrentStep } from '../utils/storage'

const ProgressIndicator = () => {
  const location = useLocation()
  const [currentStep, setCurrentStep] = useState(0)

  useEffect(() => {
    const step = getCurrentStep()
    setCurrentStep(step)
  }, [location])

  const steps = [
    { number: 1, label: 'Raw Resume', path: '/step1' },
    { number: 2, label: 'Job Description', path: '/step2' },
    { number: 3, label: 'Preview', path: '/step3' },
    { number: 4, label: 'Download', path: '/step4' },
  ]

  const getStepFromPath = (path: string): number => {
    if (path.includes('step1')) return 0
    if (path.includes('step2')) return 1
    if (path.includes('step3')) return 2
    if (path.includes('step4')) return 3
    return 0
  }

  const activeStep = getStepFromPath(location.pathname)

  return (
    <div className="flex items-center justify-center gap-4 mb-8">
      {steps.map((step, index) => (
        <div key={step.number} className="flex items-center">
          <div className="flex flex-col items-center">
            <div
              className={`w-12 h-12 rounded-full flex items-center justify-center font-semibold transition-all duration-300 ${
                index <= activeStep
                  ? 'gradient-primary text-white shadow-lg shadow-indigo-500/50'
                  : 'bg-gray-200 text-gray-400'
              }`}
            >
              {index < activeStep ? (
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              ) : (
                step.number
              )}
            </div>
            <span
              className={`mt-2 text-xs font-medium ${
                index <= activeStep ? 'text-indigo-600' : 'text-gray-400'
              }`}
            >
              {step.label}
            </span>
          </div>
          {index < steps.length - 1 && (
            <div
              className={`w-16 h-0.5 mx-2 transition-all duration-300 ${
                index < activeStep ? 'bg-gradient-to-r from-indigo-500 to-purple-500' : 'bg-gray-200'
              }`}
            />
          )}
        </div>
      ))}
    </div>
  )
}

export default ProgressIndicator

