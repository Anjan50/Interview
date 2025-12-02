import { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { Toaster } from 'sonner'
import Layout from './components/Layout'
import Home from './pages/Home'
import Step1 from './pages/Step1'
import Step2 from './pages/Step2'
import Step3 from './pages/Step3'
import Step4 from './pages/Step4'
import AnimatedBackground from './components/AnimatedBackground'
import ApiKeyModal from './components/ApiKeyModal'
import { getApiKey, getDarkMode, setDarkMode } from './utils/storage'
import { toast } from 'sonner'

function App() {
  const [showApiKeyModal, setShowApiKeyModal] = useState(false)
  const [apiKeyExists, setApiKeyExists] = useState(false)
  const [isDark, setIsDark] = useState(false)

  useEffect(() => {
    // Check for API key on first load
    const apiKey = getApiKey()
    setApiKeyExists(!!apiKey)
    if (!apiKey) {
      setShowApiKeyModal(true)
    }
    
    // Check for dark mode
    const darkMode = getDarkMode()
    setIsDark(darkMode)
    if (darkMode) {
      document.documentElement.classList.add('dark')
    }
    
    // Listen for invalid API key events
    const handleInvalidKey = () => {
      setShowApiKeyModal(true)
    }
    window.addEventListener('apiKeyInvalid', handleInvalidKey)
    
    return () => {
      window.removeEventListener('apiKeyInvalid', handleInvalidKey)
    }
  }, [])

  const handleSettingsClick = () => {
    setShowApiKeyModal(true)
  }

  const handleApiKeySuccess = () => {
    setApiKeyExists(!!getApiKey())
    toast.success('API key validated and saved successfully!')
    // Dispatch custom event to notify components of API key change
    window.dispatchEvent(new CustomEvent('apiKeyUpdated'))
  }

  const handleApiKeyError = (message: string) => {
    toast.error(message)
  }

  const toggleDarkMode = () => {
    const newDark = !isDark
    setIsDark(newDark)
    setDarkMode(newDark)
    if (newDark) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }

  return (
    <Router>
      <div className={`relative min-h-screen overflow-hidden ${isDark ? 'dark' : ''}`}>
        <AnimatedBackground />
        <Toaster position="top-right" richColors />
        <ApiKeyModal
          isOpen={showApiKeyModal}
          onClose={() => setShowApiKeyModal(false)}
          onSuccess={handleApiKeySuccess}
          onError={handleApiKeyError}
        />
        <Layout onSettingsClick={handleSettingsClick} onToggleDarkMode={toggleDarkMode} isDark={isDark}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/step1" element={<Step1 />} />
            <Route path="/step2" element={<Step2 />} />
            <Route path="/step3" element={<Step3 />} />
            <Route path="/step4" element={<Step4 />} />
          </Routes>
        </Layout>
      </div>
    </Router>
  )
}

export default App

