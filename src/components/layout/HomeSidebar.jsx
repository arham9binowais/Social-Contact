import { useSelector } from 'react-redux'
import { Link, useLocation } from 'react-router-dom'
import { HOME_TABS } from '../../utils/constants'
import { useState } from 'react'

const HomeSidebar = () => {
  const { user } = useSelector((state) => state.auth)
  const { posts } = useSelector((state) => state.posts)
  const { subscriptions, subscribers } = useSelector((state) => state.users)
  const { friends } = useSelector((state) => state.friends)
  const [activeTab, setActiveTab] = useState(HOME_TABS.ALL_POSTS)

  const userPosts = posts.filter(post => post.userId === user?.uid)
  const userSubscriptions = subscriptions[user?.uid] || []
  const userSubscribers = subscribers[user?.uid] || []
  const userFriends = friends[user?.uid] || []

  const tabs = [
    { 
      id: HOME_TABS.ALL_POSTS, 
      label: 'All Posts', 
      icon: '🌍',
      count: posts.length 
    },
    { 
      id: HOME_TABS.SUBSCRIBERS_POSTS, 
      label: 'Subscribers\' Posts', 
      icon: '👥',
      count: posts.filter(p => userSubscribers.includes(p.userId)).length,
      sublabel: `${userSubscribers.length} subscribers`
    },
    { 
      id: HOME_TABS.SUBSCRIPTIONS_POSTS, 
      label: 'Subscriptions\' Posts', 
      icon: '🔔',
      count: posts.filter(p => userSubscriptions.includes(p.userId)).length,
      sublabel: `${userSubscriptions.length} subscriptions`
    },
    { 
      id: HOME_TABS.FRIENDS_POSTS, 
      label: 'Friends\' Posts', 
      icon: '🤝',
      count: posts.filter(p => userFriends.includes(p.userId)).length,
      sublabel: `${userFriends.length} friends`
    },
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
            <p className="text-sm text-gray-500 dark:text-gray-400">{user?.email}</p>
          </div>
        </div>
        <div className="mt-3 grid grid-cols-3 gap-2 text-center text-sm">
          <div>
            <div className="font-semibold text-gray-900 dark:text-white">{userPosts.length}</div>
            <div className="text-gray-500 dark:text-gray-400">Posts</div>
          </div>
          <div>
            <div className="font-semibold text-gray-900 dark:text-white">{userSubscribers.length}</div>
            <div className="text-gray-500 dark:text-gray-400">Subscribers</div>
          </div>
          <div>
            <div className="font-semibold text-gray-900 dark:text-white">{userFriends.length}</div>
            <div className="text-gray-500 dark:text-gray-400">Friends</div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex-1 overflow-y-auto">
        <div className="p-2">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id)
                // Dispatch custom event to update home page
                window.dispatchEvent(new CustomEvent('homeTabChange', { detail: tab.id }))
              }}
              className={`w-full text-left p-3 rounded-lg mb-1 transition-colors ${
                activeTab === tab.id
                  ? 'bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400'
                  : 'hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-lg">{tab.icon}</span>
                <span className="text-xs font-medium bg-gray-200 dark:bg-gray-600 px-2 py-1 rounded-full">
                  {tab.count}
                </span>
              </div>
              <div className="mt-1">
                <div className="text-sm font-medium">{tab.label}</div>
                {tab.sublabel && (
                  <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{tab.sublabel}</div>
                )}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-gray-200 dark:border-gray-700">
        <Link
          to="/profile"
          className="flex items-center justify-center gap-2 text-sm text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300"
        >
          <span>View Full Profile</span>
          <span>→</span>
        </Link>
      </div>
    </div>
  )
}

export default HomeSidebar