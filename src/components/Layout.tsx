import { ReactNode, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { HomeIcon, DocumentTextIcon, BriefcaseIcon, EyeIcon, ArrowDownTrayIcon, Cog6ToothIcon, SunIcon, MoonIcon, ArrowPathIcon } from '@heroicons/react/24/outline'
import { Dialog } from '@headlessui/react'
import ProgressIndicator from './ProgressIndicator'
import { clearAllData } from '../utils/storage'
import { toast } from 'sonner'

interface LayoutProps {
  children: ReactNode
  onSettingsClick: () => void
  onToggleDarkMode: () => void
  isDark: boolean
}

const Layout = ({ children, onSettingsClick, onToggleDarkMode, isDark }: LayoutProps) => {
  const location = useLocation()
  const navigate = useNavigate()
  const [showStartOver, setShowStartOver] = useState(false)

  const navItems = [
    { path: '/', label: 'Home', icon: HomeIcon, shortLabel: 'Home' },
    { path: '/step1', label: 'Step 1: Raw Resume', icon: DocumentTextIcon, shortLabel: 'Step 1' },
    { path: '/step2', label: 'Step 2: Job Description', icon: BriefcaseIcon, shortLabel: 'Step 2' },
    { path: '/step3', label: 'Step 3: Preview', icon: EyeIcon, shortLabel: 'Step 3' },
    { path: '/step4', label: 'Step 4: Download', icon: ArrowDownTrayIcon, shortLabel: 'Step 4' },
  ]

  const handleStartOver = () => {
    clearAllData()
    toast.success('All data cleared. Starting fresh!')
    setShowStartOver(false)
    navigate('/')
    window.location.reload()
  }

  return (
    <div className="relative z-10 min-h-screen dark:bg-gray-900">
      <div className="flex flex-col md:flex-row">
        {/* Sidebar - Desktop */}
        <aside className="hidden md:block w-64 min-h-screen glass dark:bg-gray-800/70 border-r border-white/30 dark:border-gray-700 shadow-xl">
          <div className="p-6">
            <h1 className="text-2xl font-bold gradient-primary bg-clip-text text-transparent">
              Resume Tailor
            </h1>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">AI-Powered Resume Builder</p>
          </div>
          <nav className="px-4 space-y-2">
            {navItems.map((item) => {
              const Icon = item.icon
              const isActive = location.pathname === item.path
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                    isActive
                      ? 'gradient-primary text-white shadow-lg shadow-indigo-500/50'
                      : 'text-gray-700 dark:text-gray-300 hover:bg-white/50 dark:hover:bg-gray-700/50'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span className="font-medium">{item.label}</span>
                </Link>
              )
            })}
            <button
              onClick={onSettingsClick}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-white/50 dark:hover:bg-gray-700/50 transition-all duration-200"
            >
              <Cog6ToothIcon className="w-5 h-5" />
              <span className="font-medium">Settings</span>
            </button>
            <button
              onClick={onToggleDarkMode}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-white/50 dark:hover:bg-gray-700/50 transition-all duration-200"
            >
              {isDark ? <SunIcon className="w-5 h-5" /> : <MoonIcon className="w-5 h-5" />}
              <span className="font-medium">{isDark ? 'Light Mode' : 'Dark Mode'}</span>
            </button>
            <button
              onClick={() => setShowStartOver(true)}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all duration-200"
            >
              <ArrowPathIcon className="w-5 h-5" />
              <span className="font-medium">Start Over</span>
            </button>
          </nav>
        </aside>

        {/* Bottom Nav - Mobile */}
        <nav className="md:hidden fixed bottom-0 left-0 right-0 glass dark:bg-gray-800/70 border-t border-white/30 dark:border-gray-700 shadow-xl z-50">
          <div className="flex justify-around items-center py-2">
            {navItems.map((item) => {
              const Icon = item.icon
              const isActive = location.pathname === item.path
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex flex-col items-center gap-1 px-3 py-2 rounded-lg transition-all duration-200 ${
                    isActive
                      ? 'gradient-primary text-white'
                      : 'text-gray-700 dark:text-gray-300'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span className="text-xs font-medium">{item.shortLabel}</span>
                </Link>
              )
            })}
            <button
              onClick={onSettingsClick}
              className="flex flex-col items-center gap-1 px-3 py-2 rounded-lg text-gray-700 dark:text-gray-300"
            >
              <Cog6ToothIcon className="w-5 h-5" />
              <span className="text-xs font-medium">Settings</span>
            </button>
          </div>
        </nav>

        {/* Main Content */}
        <main className="flex-1 p-4 md:p-8 pb-20 md:pb-8">
          <ProgressIndicator />
          <div className="max-w-4xl mx-auto">{children}</div>
        </main>
      </div>

      {/* Start Over Confirmation Modal */}
      <Dialog open={showStartOver} onClose={() => setShowStartOver(false)} className="relative z-50">
        <div className="fixed inset-0 bg-black/30 backdrop-blur-sm" aria-hidden="true" />
        <div className="fixed inset-0 flex items-center justify-center p-4">
          <Dialog.Panel className="glass dark:bg-gray-800/90 rounded-2xl p-8 shadow-xl max-w-md w-full">
            <Dialog.Title className="text-2xl font-bold mb-2 gradient-primary bg-clip-text text-transparent">
              Start Over?
            </Dialog.Title>
            <Dialog.Description className="text-gray-600 dark:text-gray-400 mb-6">
              This will clear all your data including resume, keywords, tailored resume, and API key. This action cannot be undone.
            </Dialog.Description>
            <div className="flex gap-3">
              <button
                onClick={() => setShowStartOver(false)}
                className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleStartOver}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg font-semibold hover:bg-red-700 transition-colors"
              >
                Clear All Data
              </button>
            </div>
          </Dialog.Panel>
        </div>
      </Dialog>
    </div>
  )
}

export default Layout
