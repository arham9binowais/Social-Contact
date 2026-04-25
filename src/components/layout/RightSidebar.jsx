import { useSelector, useDispatch } from 'react-redux'
import { toggleSubscription } from '../../firebase/firestore'
import { Link } from 'react-router-dom'
import { useState } from 'react'

const RightSidebar = ({ title, users = [], type }) => {
  const { user } = useSelector((state) => state.auth)
  const { subscriptions } = useSelector((state) => state.users)
  const dispatch = useDispatch()
  const [loadingUsers, setLoadingUsers] = useState({})

  const isFollowing = (targetUserId) => {
    const userId = targetUserId.uid || targetUserId.id || targetUserId
    return (subscriptions[user?.uid] || []).includes(userId)
  }

  const handleFollowToggle = async (targetUserId) => {
    const targetId = targetUserId.uid || targetUserId.id || targetUserId
    setLoadingUsers(prev => ({ ...prev, [targetId]: true }))
    await toggleSubscription(user.uid, targetId)
    setLoadingUsers(prev => ({ ...prev, [targetId]: false }))
  }

  if (!title || users.length === 0) return null

  return (
    <div className="space-y-4">
      <h3 className="font-semibold text-gray-900 dark:text-white text-lg border-b border-gray-200 dark:border-gray-700 pb-2">
        {title}
        <span className="text-sm font-normal text-gray-500 dark:text-gray-400 ml-2">
          ({users.length})
        </span>
      </h3>

      <div className="space-y-3">
        {users.map(userItem => {
          const userId = userItem.uid || userItem.id
          return (
            <div key={userId} className="flex items-center justify-between group">
              <Link
                to={`/profile/${userId}`}
                className="flex items-center gap-3 flex-1 p-2 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
              >
                <div className="relative">
                  <img
                    src={userItem.photoURL || `https://ui-avatars.com/api/?name=${userItem.displayName}`}
                    alt={userItem.displayName}
                    className="w-10 h-10 rounded-full"
                  />
                  <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white dark:border-gray-800" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-gray-900 dark:text-white truncate">
                    {userItem.displayName}
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400 truncate">
                    {userItem.email}
                  </div>
                </div>
              </Link>
              
              {userId !== user?.uid && (
                <button
                  onClick={() => handleFollowToggle(userItem)}
                  disabled={loadingUsers[userId]}
                  className={`ml-2 px-3 py-1 text-xs rounded-full font-medium transition-colors ${
                    isFollowing(userId)
                      ? 'bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-500'
                      : 'bg-primary-500 text-white hover:bg-primary-600'
                  } disabled:opacity-50`}
                >
                  {loadingUsers[userId] 
                    ? '...' 
                    : isFollowing(userId) ? 'Following' : 'Follow'}
                </button>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default RightSidebar