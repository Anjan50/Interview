import { useState, useEffect } from 'react'
import { Dialog } from '@headlessui/react'
import { validateApiKey } from '../utils/api'
import { saveApiKey, getApiKey, removeApiKey } from '../utils/storage'

interface ApiKeyModalProps {
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
  onError: (message: string) => void
}

const ApiKeyModal = ({ isOpen, onClose, onSuccess, onError }: ApiKeyModalProps) => {
  const [apiKey, setApiKey] = useState('')
  const [isValidating, setIsValidating] = useState(false)

  useEffect(() => {
    if (isOpen) {
      const existingKey = getApiKey()
      setApiKey(existingKey || '')
    }
  }, [isOpen])

  const handleSave = async () => {
    if (!apiKey.trim()) {
      onError('Please enter an API key')
      return
    }

    setIsValidating(true)
    try {
      const isValid = await validateApiKey(apiKey.trim())
      if (isValid) {
        saveApiKey(apiKey.trim())
        onSuccess()
        setApiKey('')
        onClose()
      } else {
        onError('Invalid key - please check and try again')
      }
    } catch (error: any) {
      if (error.message?.includes('CORS_ERROR')) {
        onError('CORS Error: The Anthropic API blocks direct browser requests. Please install a CORS browser extension (like "CORS Unblock" or "Allow CORS") to use this app, or the API calls will fail.')
      } else {
        onError(error.message || 'Failed to validate API key. Please check your connection and try again.')
      }
    } finally {
      setIsValidating(false)
    }
  }

  return (
    <Dialog open={isOpen} onClose={onClose} className="relative z-50">
      <div className="fixed inset-0 bg-black/30 backdrop-blur-sm" aria-hidden="true" />
      <div className="fixed inset-0 flex items-center justify-center p-4">
        <Dialog.Panel className="glass rounded-2xl p-8 shadow-xl max-w-md w-full">
          <Dialog.Title className="text-2xl font-bold mb-2 gradient-primary bg-clip-text text-transparent">
            Enter your Claude API Key
          </Dialog.Title>
          <Dialog.Description className="text-gray-600 mb-6">
            Your API key is stored locally and never sent to any server except Anthropic's API.
            <br />
            <span className="text-sm text-green-600 mt-2 block">
              ✓ Direct browser access is enabled - no CORS extension needed!
            </span>
          </Dialog.Description>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                API Key
              </label>
              <input
                type="password"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !isValidating) {
                    handleSave()
                  }
                }}
                placeholder="sk-ant-..."
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                autoFocus
              />
            </div>

            <div className="flex gap-3">
              {getApiKey() && (
                <button
                  onClick={() => {
                    removeApiKey()
                    setApiKey('')
                    onSuccess()
                    onClose()
                  }}
                  disabled={isValidating}
                  className="px-4 py-2 border border-red-300 text-red-600 rounded-lg hover:bg-red-50 transition-colors disabled:opacity-50"
                >
                  Remove
                </button>
              )}
              <button
                onClick={onClose}
                disabled={isValidating}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={isValidating || !apiKey.trim()}
                className="flex-1 px-4 py-2 gradient-primary text-white rounded-lg font-semibold shadow-lg shadow-indigo-500/50 hover:shadow-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isValidating ? 'Validating...' : 'Save & Validate'}
              </button>
            </div>
          </div>
        </Dialog.Panel>
      </div>
    </Dialog>
  )
}

export default ApiKeyModal

