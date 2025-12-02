import { useState } from 'react'
import { PencilIcon, TrashIcon, PlusIcon } from '@heroicons/react/24/outline'
import { WorkExperience } from '../types/resume'

interface WorkExperienceEditorProps {
  experience: WorkExperience
  index: number
  onUpdate: (index: number, updated: WorkExperience) => void
  keywords?: string[]
  onImproveBullet?: (bulletIdx: number) => void
}

const WorkExperienceEditor = ({ experience, index, onUpdate, keywords }: WorkExperienceEditorProps) => {
  const [isEditing, setIsEditing] = useState(false)
  const [bullets, setBullets] = useState(experience.bullets)
  const [showAllBullets, setShowAllBullets] = useState(false)

  const handleSave = () => {
    onUpdate(index, { ...experience, bullets })
    setIsEditing(false)
  }

  const handleAddBullet = () => {
    setBullets([...bullets, ''])
  }

  const handleRemoveBullet = (bulletIdx: number) => {
    setBullets(bullets.filter((_, i) => i !== bulletIdx))
  }

  const handleBulletChange = (bulletIdx: number, value: string) => {
    const newBullets = [...bullets]
    newBullets[bulletIdx] = value
    setBullets(newBullets)
  }

  // Highlight bullets that match keywords
  const getBulletRelevance = (bullet: string): number => {
    if (!keywords) return 0
    const lowerBullet = bullet.toLowerCase()
    return keywords.filter(kw => lowerBullet.includes(kw.toLowerCase())).length
  }

  // Sort bullets by relevance (most relevant first)
  const sortedBullets = [...bullets].sort((a, b) => getBulletRelevance(b) - getBulletRelevance(a))
  const displayedBullets = showAllBullets ? sortedBullets : sortedBullets.slice(0, 2)

  return (
    <div className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
      <div className="flex items-center justify-between mb-3">
        <div>
          <h4 className="font-semibold text-gray-800 dark:text-gray-200">{experience.title}</h4>
          <p className="text-sm text-gray-600 dark:text-gray-400">{experience.company} | {experience.location}</p>
          <p className="text-xs text-gray-500 dark:text-gray-500">{experience.startDate} - {experience.endDate}</p>
        </div>
        <button
          onClick={() => setIsEditing(!isEditing)}
          className="p-2 text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 rounded-lg transition-colors"
        >
          <PencilIcon className="w-5 h-5" />
        </button>
      </div>

      {isEditing ? (
        <div className="space-y-2">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Bullet Points</span>
            <button
              onClick={handleAddBullet}
              className="flex items-center gap-1 px-2 py-1 text-xs text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 rounded"
            >
              <PlusIcon className="w-4 h-4" />
              Add
            </button>
          </div>
          {bullets.map((bullet, bulletIdx) => (
            <div key={bulletIdx} className="flex gap-2">
              <input
                type="text"
                value={bullet || ''}
                onChange={(e) => handleBulletChange(bulletIdx, e.target.value)}
                className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 text-sm"
                placeholder="Achievement or responsibility"
              />
              <button
                onClick={() => handleRemoveBullet(bulletIdx)}
                className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded"
              >
                <TrashIcon className="w-4 h-4" />
              </button>
            </div>
          ))}
          <div className="flex gap-2 mt-3">
            <button
              onClick={handleSave}
              className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700"
            >
              Save
            </button>
            <button
              onClick={() => {
                setBullets(experience.bullets)
                setIsEditing(false)
              }}
              className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm hover:bg-gray-50 dark:hover:bg-gray-700"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <div>
          <ul className="space-y-1">
            {displayedBullets.map((bullet, i) => {
              const relevance = getBulletRelevance(bullet)
              return (
                <li
                  key={i}
                  className={`text-sm ${
                    relevance > 0 ? 'text-indigo-700 dark:text-indigo-400 font-medium' : 'text-gray-700 dark:text-gray-300'
                  }`}
                >
                  • {bullet}
                  {relevance > 0 && (
                    <span className="ml-2 text-xs text-green-600 dark:text-green-400">
                      ({relevance} keyword match{relevance > 1 ? 'es' : ''})
                    </span>
                  )}
                </li>
              )
            })}
          </ul>
          {bullets.length > 2 && (
            <button
              onClick={() => setShowAllBullets(!showAllBullets)}
              className="mt-2 text-xs text-indigo-600 hover:text-indigo-700 dark:text-indigo-400"
            >
              {showAllBullets ? `Show less (showing ${bullets.length})` : `Show all (${bullets.length} total)`}
            </button>
          )}
          <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
            💡 Tip: Only the top 2 most relevant bullets will appear in PDF
          </p>
        </div>
      )}
    </div>
  )
}

export default WorkExperienceEditor

