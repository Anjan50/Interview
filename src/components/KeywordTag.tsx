import { XMarkIcon } from '@heroicons/react/24/outline'

interface KeywordTagProps {
  keyword: string
  category: 'hardSkills' | 'softSkills' | 'verbs' | 'domains'
  onRemove?: () => void
}

const KeywordTag = ({ keyword, category, onRemove }: KeywordTagProps) => {
  const colors = {
    hardSkills: 'bg-blue-100 text-blue-800 border-blue-200',
    softSkills: 'bg-purple-100 text-purple-800 border-purple-200',
    verbs: 'bg-green-100 text-green-800 border-green-200',
    domains: 'bg-orange-100 text-orange-800 border-orange-200',
  }

  return (
    <span
      className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium border ${colors[category]}`}
    >
      {keyword}
      {onRemove && (
        <button
          onClick={onRemove}
          className="ml-1 hover:bg-black/10 rounded-full p-0.5 transition-colors"
        >
          <XMarkIcon className="w-3 h-3" />
        </button>
      )}
    </span>
  )
}

export default KeywordTag

