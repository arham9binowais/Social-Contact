const SaveButton = ({ isSaved, onSave }) => {
  return (
    <button
      onClick={onSave}
      className={`flex items-center gap-1 px-3 py-2 rounded-lg transition-colors ${
        isSaved
          ? 'text-yellow-500 hover:bg-yellow-50 dark:hover:bg-yellow-900/20'
          : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
      }`}
    >
      <svg className="w-5 h-5" fill={isSaved ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
      </svg>
      <span className="hidden sm:inline text-sm">{isSaved ? 'Saved' : 'Save'}</span>
    </button>
  )
}

export default SaveButton