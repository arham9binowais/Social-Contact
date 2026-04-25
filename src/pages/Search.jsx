import { useState, useEffect } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import PostCard from '../components/post/PostCard'
import { addRecentSearch } from '../redux/slices/userSlice'

const Search = () => {
  const [searchTerm, setSearchTerm] = useState('')
  const [searchResults, setSearchResults] = useState([])
  const { posts } = useSelector((state) => state.posts)
  const dispatch = useDispatch()

  useEffect(() => {
    if (searchTerm.trim()) {
      const results = posts.filter(post => 
        post.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        post.userName?.toLowerCase().includes(searchTerm.toLowerCase())
      )
      setSearchResults(results)
    } else {
      // Show trending posts sorted by likes when no search
      const trendingPosts = [...posts]
        .sort((a, b) => (b.likes?.length || 0) - (a.likes?.length || 0))
        .slice(0, 20)
      setSearchResults(trendingPosts)
    }
  }, [searchTerm, posts])

  const handleSearch = (e) => {
    e.preventDefault()
    if (searchTerm.trim()) {
      dispatch(addRecentSearch(searchTerm.trim()))
    }
  }

  return (
    <div className="w-full">
      {/* Search Bar */}
      <form onSubmit={handleSearch} className="mb-6">
        <div className="relative">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search posts, users, descriptions..."
            className="input-field pl-12 pr-4 py-3 text-lg"
          />
          <svg
            className="absolute left-4 top-1/2 transform -translate-y-1/2 w-6 h-6 text-gray-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
          {searchTerm && (
            <button
              type="button"
              onClick={() => setSearchTerm('')}
              className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              ✕
            </button>
          )}
        </div>
      </form>

      {/* Results */}
      {searchTerm && (
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
          Found {searchResults.length} result{searchResults.length !== 1 ? 's' : ''} 
          {searchTerm && ` for "${searchTerm}"`}
        </p>
      )}

      {searchResults.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">🔍</div>
          <h3 className="text-xl font-semibold text-gray-600 dark:text-gray-400">
            {searchTerm ? 'No results found' : 'Trending Posts'}
          </h3>
          <p className="text-gray-500 dark:text-gray-500 mt-2">
            {searchTerm 
              ? 'Try different keywords or check your spelling' 
              : 'Most liked and popular posts will appear here'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {searchResults.map(post => (
            <div key={post.id} className="transform hover:scale-105 transition-transform">
              <PostCard post={post} compact />
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default Search