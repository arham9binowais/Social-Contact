import { PROFILE_TABS } from '../../utils/constants'

const ProfileTabs = ({ activeTab, setActiveTab }) => {
  const tabs = [
    { id: PROFILE_TABS.POSTS, label: 'Posts', icon: '📝' },
    { id: PROFILE_TABS.LIKED, label: 'Liked', icon: '❤️' },
    { id: PROFILE_TABS.SAVED, label: 'Saved', icon: '🔖' },
  ]

  return (
    <div className="flex border-b border-gray-200 dark:border-gray-700">
      {tabs.map(tab => (
        <button
          key={tab.id}
          onClick={() => setActiveTab(tab.id)}
          className={`flex-1 py-3 text-sm font-medium transition-colors relative ${
            activeTab === tab.id
              ? 'text-primary-600 dark:text-primary-400'
              : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
          }`}
        >
          <span className="mr-2">{tab.icon}</span>
          {tab.label}
          {activeTab === tab.id && (
            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary-500" />
          )}
        </button>
      ))}
    </div>
  )
}

export default ProfileTabs