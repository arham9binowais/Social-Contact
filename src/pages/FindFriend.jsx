import { useState } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import FriendCard from '../components/friend/FriendCard'
import FriendChat from '../components/friend/FriendChat'
import { setChatOpen } from '../redux/slices/uiSlice'

const FindFriend = () => {
  const [searchTerm, setSearchTerm] = useState('')
  const { users } = useSelector((state) => state.users)
  const { user } = useSelector((state) => state.auth)
  const { chatOpen } = useSelector((state) => state.ui)
  const dispatch = useDispatch()

  const filteredUsers = users.filter(u => {
    const userId = u.uid || u.id
    if (userId === user?.uid) return false // Don't show current user
    
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase()
      return (
        u.displayName?.toLowerCase().includes(searchLower) ||
        u.email?.toLowerCase().includes(searchLower) ||
        u.bio?.toLowerCase().includes(searchLower)
      )
    }
    return true
  })

  const handleCloseChat = () => {
    dispatch(setChatOpen(null))
  }

  return (
    <div className="w-full">
      {/* Header */}
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
          Find Friends
        </h2>
        <p className="text-gray-500 dark:text-gray-400">
          Connect with people and grow your network
        </p>
      </div>

      {/* Search */}
      <div className="mb-6">
        <div className="relative">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search users by name, email, or bio..."
            className="input-field pl-12"
          />
          <svg
            className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          {searchTerm && (
            <button
              onClick={() => setSearchTerm('')}
              className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {/* Users Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredUsers.map(userItem => {
          const userId = userItem.uid || userItem.id
          return <FriendCard key={userId} user={userItem} />
        })}
      </div>

      {filteredUsers.length === 0 && (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">
            {searchTerm ? '🔍' : '👥'}
          </div>
          <h3 className="text-xl font-semibold text-gray-600 dark:text-gray-400">
            {searchTerm ? 'No users found' : 'No other users yet'}
          </h3>
          <p className="text-gray-500 dark:text-gray-500 mt-2">
            {searchTerm 
              ? 'Try different search terms' 
              : 'Invite friends to join Social Contact!'}
          </p>
        </div>
      )}

      {/* Chat Modal - Opens when clicking chat button */}
      {chatOpen && (
        <div 
          className="fixed inset-0 z-[200] flex items-center justify-center bg-black bg-opacity-50 p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) handleCloseChat()
          }}
        >
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-lg h-[600px] max-h-[90vh] flex flex-col">
            <FriendChat 
              friendId={chatOpen} 
              onClose={handleCloseChat} 
            />
          </div>
        </div>
      )}
    </div>
  )
}

export default FindFriend