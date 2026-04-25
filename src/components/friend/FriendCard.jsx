import { useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import { setChatOpen } from '../../redux/slices/uiSlice'
import { sendFriendRequest, acceptFriendRequest, rejectFriendRequest } from '../../firebase/firestore'
import { createNotification } from '../../firebase/firestore'
import toast from 'react-hot-toast'
import { useState } from 'react'

const FriendCard = ({ user: friendUser }) => {
  const { user } = useSelector((state) => state.auth)
  const { friends, friendRequests } = useSelector((state) => state.friends)
  const { users } = useSelector((state) => state.users)
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)

  const friendId = friendUser.uid || friendUser.id
  const userId = user?.uid

  const isFriend = friends[userId]?.includes(friendId) || false
  
  // Check if current user has sent a pending request to this user
  const sentRequest = friendRequests?.find(
    r => r.from === userId && r.to === friendId && r.status === 'pending'
  )
  
  // Check if this user has sent a pending request to current user
  const receivedRequest = friendRequests?.find(
    r => r.from === friendId && r.to === userId && r.status === 'pending'
  )

  const handleSendRequest = async () => {
    if (!userId) {
      toast.error('You must be logged in')
      return
    }
    
    setLoading(true)
    try {
      const currentUserData = users.find(u => (u.uid === userId) || (u.id === userId)) || user
      
      // Send friend request
      await sendFriendRequest(userId, friendId, {
        displayName: currentUserData?.displayName || user?.displayName || 'User',
        photoURL: currentUserData?.photoURL || user?.photoURL || '',
      })
      
      // Create notification for the recipient
      await createNotification({
        userId: friendId,
        type: 'friend_request',
        message: `${currentUserData?.displayName || user?.displayName || 'Someone'} sent you a friend request`,
        from: userId,
      })
      
      toast.success('Friend request sent!')
    } catch (error) {
      console.error('Error sending friend request:', error)
      toast.error('Failed to send friend request')
    } finally {
      setLoading(false)
    }
  }

  const handleAccept = async () => {
    setLoading(true)
    try {
      await acceptFriendRequest(receivedRequest.id, friendId, userId)
      
      // Notify the sender
      const currentUserData = users.find(u => (u.uid === userId) || (u.id === userId)) || user
      await createNotification({
        userId: friendId,
        type: 'friend_accepted',
        message: `${currentUserData?.displayName || user?.displayName} accepted your friend request`,
        from: userId,
      })
      
      toast.success('Friend request accepted!')
    } catch (error) {
      console.error('Error accepting friend request:', error)
      toast.error('Failed to accept request')
    } finally {
      setLoading(false)
    }
  }

  const handleReject = async () => {
    setLoading(true)
    try {
      await rejectFriendRequest(receivedRequest.id)
      toast.success('Friend request rejected')
    } catch (error) {
      console.error('Error rejecting friend request:', error)
      toast.error('Failed to reject request')
    } finally {
      setLoading(false)
    }
  }

  const handleOpenChat = () => {
    dispatch(setChatOpen(friendId))
  }

  const getButton = () => {
    if (isFriend) {
      return (
        <div className="flex gap-2">
          <button
            onClick={handleOpenChat}
            className="flex-1 px-3 py-2 bg-primary-500 text-white rounded-lg text-sm font-medium hover:bg-primary-600 transition-colors"
          >
            💬 Chat
          </button>
          <button
            onClick={() => navigate(`/profile/${friendId}`)}
            className="px-3 py-2 bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-lg text-sm font-medium hover:bg-gray-300 dark:hover:bg-gray-500 transition-colors"
          >
            👤 Profile
          </button>
        </div>
      )
    }

    if (sentRequest) {
      return (
        <button
          disabled
          className="w-full px-3 py-2 bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400 rounded-lg text-sm font-medium cursor-not-allowed"
        >
          ⏳ Request Sent
        </button>
      )
    }

    if (receivedRequest) {
      return (
        <div className="flex gap-2">
          <button
            onClick={handleAccept}
            disabled={loading}
            className="flex-1 px-3 py-2 bg-green-500 text-white rounded-lg text-sm font-medium hover:bg-green-600 transition-colors disabled:opacity-50"
          >
            {loading ? '...' : '✓ Accept'}
          </button>
          <button
            onClick={handleReject}
            disabled={loading}
            className="flex-1 px-3 py-2 bg-red-500 text-white rounded-lg text-sm font-medium hover:bg-red-600 transition-colors disabled:opacity-50"
          >
            {loading ? '...' : '✗ Reject'}
          </button>
        </div>
      )
    }

    return (
      <button
        onClick={handleSendRequest}
        disabled={loading}
        className="w-full px-3 py-2 bg-primary-500 text-white rounded-lg text-sm font-medium hover:bg-primary-600 transition-colors disabled:opacity-50"
      >
        {loading ? 'Sending...' : '🤝 Add Friend'}
      </button>
    )
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-4 hover:shadow-lg transition-shadow">
      <div className="text-center mb-4">
        <img
          src={friendUser.photoURL || `https://ui-avatars.com/api/?name=${friendUser.displayName || 'User'}&size=128`}
          alt={friendUser.displayName}
          className="w-20 h-20 rounded-full mx-auto mb-3 object-cover border-2 border-gray-200 dark:border-gray-700"
          onError={(e) => {
            e.target.src = `https://ui-avatars.com/api/?name=${friendUser.displayName || 'User'}&size=128`
          }}
        />
        <h3 className="font-semibold text-gray-900 dark:text-white">
          {friendUser.displayName || 'User'}
        </h3>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          {friendUser.email}
        </p>
        {friendUser.bio && (
          <p className="text-xs text-gray-400 dark:text-gray-500 mt-1 line-clamp-2">
            {friendUser.bio}
          </p>
        )}
      </div>

      {getButton()}
    </div>
  )
}

export default FriendCard