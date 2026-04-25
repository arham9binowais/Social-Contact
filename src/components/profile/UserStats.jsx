import { useSelector } from 'react-redux'

const UserStats = ({ user: profileUser }) => {
  const { posts } = useSelector((state) => state.posts)
  const { subscriptions, subscribers } = useSelector((state) => state.users)
  const { friends } = useSelector((state) => state.friends)

  const userPosts = posts.filter(post => post.userId === profileUser.uid)
  const userSubscriptions = subscriptions[profileUser.uid] || []
  const userSubscribers = subscribers[profileUser.uid] || []
  const userFriends = friends[profileUser.uid] || []

  const stats = [
    { label: 'Posts', value: userPosts.length, icon: '📝' },
    { label: 'Friends', value: userFriends.length, icon: '🤝' },
    { label: 'Followers', value: userSubscribers.length, icon: '👥' },
    { label: 'Following', value: userSubscriptions.length, icon: '🔔' },
  ]

  return (
    <div className="grid grid-cols-4 gap-4 mb-6">
      {stats.map(stat => (
        <div
          key={stat.label}
          className="bg-white dark:bg-gray-800 rounded-lg shadow p-4 text-center"
        >
          <div className="text-2xl mb-1">{stat.icon}</div>
          <div className="text-xl font-bold text-gray-900 dark:text-white">
            {stat.value}
          </div>
          <div className="text-xs text-gray-500 dark:text-gray-400">
            {stat.label}
          </div>
        </div>
      ))}
    </div>
  )
}

export default UserStats