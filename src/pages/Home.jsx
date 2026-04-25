import { useState, useEffect } from 'react'
import { useSelector } from 'react-redux'
import PostCard from '../components/post/PostCard'
import { HOME_TABS } from '../utils/constants'

const Home = () => {
  const [activeTab, setActiveTab] = useState(HOME_TABS.ALL_POSTS)
  const { posts } = useSelector((state) => state.posts)
  const { user } = useSelector((state) => state.auth)
  const { subscriptions, subscribers } = useSelector((state) => state.users)
  const { friends } = useSelector((state) => state.friends)

  // Save active tab to localStorage for sidebar use
  useEffect(() => {
    localStorage.setItem('homeActiveTab', activeTab)
  }, [activeTab])

  const userSubscriptions = subscriptions[user?.uid] || []
  const userSubscribers = subscribers[user?.uid] || []
  const userFriends = friends[user?.uid] || []

  const getFilteredPosts = () => {
    switch (activeTab) {
      case HOME_TABS.SUBSCRIBERS_POSTS:
        return posts.filter(post => {
          const postUserId = post.userId || post.id
          return userSubscribers.includes(postUserId)
        })
      case HOME_TABS.SUBSCRIPTIONS_POSTS:
        return posts.filter(post => {
          const postUserId = post.userId || post.id
          return userSubscriptions.includes(postUserId)
        })
      case HOME_TABS.FRIENDS_POSTS:
        return posts.filter(post => {
          const postUserId = post.userId || post.id
          return userFriends.includes(postUserId)
        })
      default:
        return posts
    }
  }

  const filteredPosts = getFilteredPosts()

  return (
    <div>
      {/* Tabs - Sticky with proper mobile spacing */}
      <div className="sticky top-14 md:top-16 z-20 bg-gray-50 dark:bg-gray-900 pt-2 pb-3 -mx-4 px-4">
        <div className="flex gap-2 overflow-x-auto hide-scrollbar">
          <button
            onClick={() => setActiveTab(HOME_TABS.ALL_POSTS)}
            className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all flex-shrink-0 ${
              activeTab === HOME_TABS.ALL_POSTS
                ? 'bg-primary-500 text-white shadow-lg'
                : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 border border-gray-200 dark:border-gray-700'
            }`}
          >
            🌍 All Posts
          </button>
          <button
            onClick={() => setActiveTab(HOME_TABS.SUBSCRIBERS_POSTS)}
            className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all flex-shrink-0 ${
              activeTab === HOME_TABS.SUBSCRIBERS_POSTS
                ? 'bg-primary-500 text-white shadow-lg'
                : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 border border-gray-200 dark:border-gray-700'
            }`}
          >
            👥 Subscribers
            <span className="ml-1 text-xs opacity-75">({userSubscribers.length})</span>
          </button>
          <button
            onClick={() => setActiveTab(HOME_TABS.SUBSCRIPTIONS_POSTS)}
            className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all flex-shrink-0 ${
              activeTab === HOME_TABS.SUBSCRIPTIONS_POSTS
                ? 'bg-primary-500 text-white shadow-lg'
                : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 border border-gray-200 dark:border-gray-700'
            }`}
          >
            🔔 Subscriptions
            <span className="ml-1 text-xs opacity-75">({userSubscriptions.length})</span>
          </button>
          <button
            onClick={() => setActiveTab(HOME_TABS.FRIENDS_POSTS)}
            className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all flex-shrink-0 ${
              activeTab === HOME_TABS.FRIENDS_POSTS
                ? 'bg-primary-500 text-white shadow-lg'
                : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 border border-gray-200 dark:border-gray-700'
            }`}
          >
            🤝 Friends
            <span className="ml-1 text-xs opacity-75">({userFriends.length})</span>
          </button>
        </div>
      </div>

      {/* Posts */}
      <div className="mt-2">
        {filteredPosts.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">
              {activeTab === HOME_TABS.ALL_POSTS ? '📭' : 
               activeTab === HOME_TABS.FRIENDS_POSTS ? '🤝' : '👥'}
            </div>
            <h3 className="text-xl font-semibold text-gray-600 dark:text-gray-400">
              {activeTab === HOME_TABS.ALL_POSTS ? 'No posts yet' : 
               `No ${activeTab.replace('_', ' ')} yet`}
            </h3>
            <p className="text-gray-500 dark:text-gray-500 mt-2">
              {activeTab === HOME_TABS.ALL_POSTS 
                ? 'Be the first to create a post!' 
                : 'Connect with more people to see their posts'}
            </p>
          </div>
        ) : (
          <div className="space-y-6 pb-4">
            {filteredPosts.map(post => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
        )}
      </div>

      {/* Custom CSS for hiding scrollbar */}
      <style jsx>{`
        .hide-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .hide-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>
    </div>
  )
}

export default Home