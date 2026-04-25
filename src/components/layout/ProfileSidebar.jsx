import { useSelector } from 'react-redux'
import { useParams } from 'react-router-dom'

const ProfileSidebar = () => {
  const { userId } = useParams()
  const { user } = useSelector((state) => state.auth)
  const { users } = useSelector((state) => state.users)
  const { friends } = useSelector((state) => state.friends)
  const { subscriptions, subscribers } = useSelector((state) => state.users)

  const profileUser = userId ? users.find(u => u.uid === userId) : user
  const profileFriends = friends[profileUser?.uid] || []
  const profileSubscribers = subscribers[profileUser?.uid] || []
  const profileSubscriptions = subscriptions[profileUser?.uid] || []

  const friendsList = users.filter(u => profileFriends.includes(u.uid))
  const subscribersList = users.filter(u => profileSubscribers.includes(u.uid))
  const subscriptionsList = users.filter(u => profileSubscriptions.includes(u.uid))

  return (
    <div className="h-full flex flex-col">
      {/* Profile Summary */}
      <div className="p-4 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center gap-3">
          <img
            src={profileUser?.photoURL || `https://ui-avatars.com/api/?name=${profileUser?.displayName}`}
            alt={profileUser?.displayName}
            className="w-16 h-16 rounded-full"
          />
          <div>
            <h3 className="font-semibold text-gray-900 dark:text-white text-lg">
              {profileUser?.displayName}
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">{profileUser?.email}</p>
          </div>
        </div>
      </div>

      {/* Stats and Lists */}
      <div className="flex-1 overflow-y-auto">
        {/* Friends */}
        <div className="p-4 border-b border-gray-200 dark:border-gray-700">
          <h4 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">
            Friends ({profileFriends.length})
          </h4>
          <div className="space-y-2">
            {friendsList.slice(0, 5).map(friend => (
              <div key={friend.uid} className="flex items-center gap-2">
                <img
                  src={friend.photoURL || `https://ui-avatars.com/api/?name=${friend.displayName}`}
                  alt={friend.displayName}
                  className="w-8 h-8 rounded-full"
                />
                <span className="text-sm text-gray-700 dark:text-gray-300">{friend.displayName}</span>
              </div>
            ))}
            {friendsList.length > 5 && (
              <p className="text-xs text-primary-500">+{friendsList.length - 5} more</p>
            )}
          </div>
        </div>

        {/* Subscribers */}
        <div className="p-4 border-b border-gray-200 dark:border-gray-700">
          <h4 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">
            Subscribers ({profileSubscribers.length})
          </h4>
          <div className="space-y-2">
            {subscribersList.slice(0, 5).map(subscriber => (
              <div key={subscriber.uid} className="flex items-center gap-2">
                <img
                  src={subscriber.photoURL || `https://ui-avatars.com/api/?name=${subscriber.displayName}`}
                  alt={subscriber.displayName}
                  className="w-8 h-8 rounded-full"
                />
                <span className="text-sm text-gray-700 dark:text-gray-300">{subscriber.displayName}</span>
              </div>
            ))}
            {subscribersList.length > 5 && (
              <p className="text-xs text-primary-500">+{subscribersList.length - 5} more</p>
            )}
          </div>
        </div>

        {/* Subscriptions */}
        <div className="p-4">
          <h4 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">
            Subscriptions ({profileSubscriptions.length})
          </h4>
          <div className="space-y-2">
            {subscriptionsList.slice(0, 5).map(subscription => (
              <div key={subscription.uid} className="flex items-center gap-2">
                <img
                  src={subscription.photoURL || `https://ui-avatars.com/api/?name=${subscription.displayName}`}
                  alt={subscription.displayName}
                  className="w-8 h-8 rounded-full"
                />
                <span className="text-sm text-gray-700 dark:text-gray-300">{subscription.displayName}</span>
              </div>
            ))}
            {subscriptionsList.length > 5 && (
              <p className="text-xs text-primary-500">+{subscriptionsList.length - 5} more</p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default ProfileSidebar