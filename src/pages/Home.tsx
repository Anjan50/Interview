import { Link } from 'react-router-dom'
import { ArrowRightIcon } from '@heroicons/react/24/outline'

const Home = () => {
  return (
    <div className="glass rounded-2xl p-8 shadow-xl">
      <div className="text-center">
        <h1 className="text-4xl font-bold mb-4 gradient-primary bg-clip-text text-transparent">
          Welcome to Resume Tailor
        </h1>
        <p className="text-gray-600 text-lg mb-8">
          Transform your resume into a tailored masterpiece for any job application
        </p>
        <Link
          to="/step1"
          className="inline-flex items-center gap-2 px-6 py-3 gradient-primary text-white rounded-lg font-semibold shadow-lg shadow-indigo-500/50 hover:shadow-xl hover:shadow-indigo-500/60 transition-all duration-200"
        >
          Get Started
          <ArrowRightIcon className="w-5 h-5" />
        </Link>
      </div>

      <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="glass rounded-xl p-6">
          <h3 className="text-xl font-semibold mb-2 text-indigo-600">Step 1: Paste Resume</h3>
          <p className="text-gray-600">Paste your raw resume text and let AI parse it into structured data</p>
        </div>
        <div className="glass rounded-xl p-6">
          <h3 className="text-xl font-semibold mb-2 text-indigo-600">Step 2: Job Description</h3>
          <p className="text-gray-600">Paste the job description to tailor your resume</p>
        </div>
        <div className="glass rounded-xl p-6">
          <h3 className="text-xl font-semibold mb-2 text-indigo-600">Step 3: Preview</h3>
          <p className="text-gray-600">Review your tailored resume before downloading</p>
        </div>
        <div className="glass rounded-xl p-6">
          <h3 className="text-xl font-semibold mb-2 text-indigo-600">Step 4: Download</h3>
          <p className="text-gray-600">Download your perfectly tailored resume as PDF</p>
        </div>
      </div>
    </div>
  )
}

export default Home

