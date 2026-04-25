import { useSelector, useDispatch } from 'react-redux'
import { setChatOpen } from '../../redux/slices/uiSlice'
import { removeFriendFromList } from '../../services/friendService'
import toast from 'react-hot-toast'

const FindFriendSidebar = () => {
  const { user } = useSelector((state) => state.auth)
  const { users } = useSelector((state) => state.users)
  const { friends } = useSelector((state) => state.friends)
  const dispatch = useDispatch()

  const userFriends = friends[user?.uid] || []
  const friendsList = users.filter(u => {
    const userId = u.uid || u.id
    return userFriends.includes(userId)
  })

  const handleRemoveFriend = async (friendId) => {
    if (window.confirm('Are you sure you want to remove this friend?')) {
      try {
        await removeFriendFromList(user.uid, friendId)
        toast.success('Friend removed')
      } catch (error) {
        toast.error('Failed to remove friend')
      }
    }
  }

  const handleOpenChat = (friendId) => {
    dispatch(setChatOpen(friendId))
  }

  return (
    <div className="h-full flex flex-col">
      {/* User Profile Summary */}
      <div className="p-4 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center gap-3">
          <img
            src={user?.photoURL || `https://ui-avatars.com/api/?name=${user?.displayName || 'User'}`}
            alt={user?.displayName}
            className="w-12 h-12 rounded-full object-cover"
          />
          <div>
            <h3 className="font-semibold text-gray-900 dark:text-white">{user?.displayName}</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">{userFriends.length} friends</p>
          </div>
        </div>
      </div>

      {/* Friends List */}
      <div className="flex-1 overflow-y-auto">
        <div className="p-4">
          <h4 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">
            Your Friends
          </h4>

          {friendsList.length === 0 ? (
            <div className="text-center py-8">
              <span className="text-4xl">🤝</span>
              <p className="text-sm text-gray-400 dark:text-gray-500 mt-2">
                No friends yet
              </p>
              <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                Find friends to connect!
              </p>
            </div>
          ) : (
            <div className="space-y-1">
              {friendsList.map(friend => {
                const friendId = friend.uid || friend.id
                return (
                  <div
                    key={friendId}
                    className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors group"
                  >
                    <img
                      src={friend.photoURL || `https://ui-avatars.com/api/?name=${friend.displayName || 'User'}&size=64`}
                      alt={friend.displayName}
                      className="w-10 h-10 rounded-full object-cover cursor-pointer"
                      onClick={() => handleOpenChat(friendId)}
                      title="Click to chat"
                    />
                    <div 
                      className="flex-1 min-w-0 cursor-pointer"
                      onClick={() => handleOpenChat(friendId)}
                    >
                      <div className="text-sm font-medium text-gray-900 dark:text-white truncate">
                        {friend.displayName || 'User'}
                      </div>
                      <div className="text-xs text-gray-500 dark:text-gray-400 truncate">
                        {friend.email}
                      </div>
                    </div>
                    <button
                      onClick={() => handleRemoveFriend(friendId)}
                      className="opacity-0 group-hover:opacity-100 p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-full transition-all"
                      title="Remove friend"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>

      {/* Footer Tip */}
      <div className="p-4 border-t border-gray-200 dark:border-gray-700">
        <p className="text-xs text-gray-400 dark:text-gray-500 text-center">
          💡 Click on a friend to start chatting
        </p>
      </div>
    </div>
  )
}

export default FindFriendSidebar