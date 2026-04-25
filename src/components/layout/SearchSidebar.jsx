import { useSelector, useDispatch } from 'react-redux'
import { addRecentSearch } from '../../redux/slices/userSlice'

const SearchSidebar = () => {
  const { user } = useSelector((state) => state.auth)
  const { recentSearches } = useSelector((state) => state.users)
  const dispatch = useDispatch()

  const handleSearchClick = (search) => {
    dispatch(addRecentSearch(search))
    // Dispatch event to update search page
    window.dispatchEvent(new CustomEvent('searchTermChange', { detail: search }))
  }

  const trendingTopics = [
    'photography',
    'travel',
    'food',
    'technology',
    'nature',
    'music',
    'art',
    'fitness',
  ]

  return (
    <div className="h-full flex flex-col">
      {/* User Profile Summary */}
      <div className="p-4 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center gap-3">
          <img
            src={user?.photoURL || `https://ui-avatars.com/api/?name=${user?.displayName}`}
            alt={user?.displayName}
            className="w-12 h-12 rounded-full"
          />
          <div>
            <h3 className="font-semibold text-gray-900 dark:text-white">{user?.displayName}</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">Search & Discover</p>
          </div>
        </div>
      </div>

      {/* Recent Searches */}
      <div className="flex-1 overflow-y-auto">
        <div className="p-4">
          <h4 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">
            Recent Searches
          </h4>
          
          {recentSearches.length === 0 ? (
            <p className="text-sm text-gray-400 dark:text-gray-500 italic">
              No recent searches
            </p>
          ) : (
            <div className="space-y-1">
              {recentSearches.map((search, index) => (
                <button
                  key={index}
                  onClick={() => handleSearchClick(search)}
                  className="w-full text-left px-3 py-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors flex items-center gap-2"
                >
                  <span className="text-gray-400">🕐</span>
                  <span className="text-sm text-gray-700 dark:text-gray-300">{search}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Trending Topics */}
        <div className="p-4 border-t border-gray-200 dark:border-gray-700">
          <h4 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">
            Trending Topics
          </h4>
          <div className="flex flex-wrap gap-2">
            {trendingTopics.map(topic => (
              <button
                key={topic}
                onClick={() => handleSearchClick(topic)}
                className="px-3 py-1 text-xs bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded-full hover:bg-primary-100 dark:hover:bg-primary-900/30 hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
              >
                #{topic}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default SearchSidebar