const LikeButton = ({ isLiked, onLike, disabled = false }) => {
  return (
    <button
      onClick={onLike}
      disabled={disabled}
      className={`flex items-center gap-1 px-3 py-2 rounded-lg transition-colors ${
        isLiked
          ? 'text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20'
          : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
      } disabled:opacity-50`}
    >
      <svg className="w-5 h-5" fill={isLiked ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
      </svg>
      <span className="hidden sm:inline text-sm">{isLiked ? 'Liked' : 'Like'}</span>
    </button>
  )
}

export default LikeButton