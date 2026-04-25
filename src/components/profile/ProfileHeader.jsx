import { useSelector, useDispatch } from 'react-redux'
import { toggleSubscription } from '../../firebase/firestore'
import { sendFriendReq, acceptFriendReq, rejectFriendReq } from '../../services/friendService'
import { isFollowing, isFriend } from '../../utils/helpers'
import { setCreatePostModal, setEditProfileModal } from '../../redux/slices/uiSlice'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'

const ProfileHeader = ({ user: profileUser, isOwnProfile }) => {
  const { user } = useSelector((state) => state.auth)
  const { subscriptions } = useSelector((state) => state.users)
  const { friends, friendRequests } = useSelector((state) => state.friends)
  const dispatch = useDispatch()
  const [loadingFollow, setLoadingFollow] = useState(false)
  const [loadingFriend, setLoadingFriend] = useState(false)

  const profileId = profileUser?.uid || profileUser?.id
  const userId = user?.uid

  const following = isFollowing(userId, profileId, subscriptions)
  const friend = isFriend(userId, profileId, friends)

  // Check friend request status
  const existingRequest = friendRequests?.find(
    r => r.from === userId && r.to === profileId
  )
  const receivedRequest = friendRequests?.find(
    r => r.from === profileId && r.to === userId && r.status === 'pending'
  )

  const handleFollow = async () => {
    setLoadingFollow(true)
    try {
      await toggleSubscription(userId, profileId)
      toast.success(following ? 'Unfollowed' : 'Following')
    } catch (error) {
      toast.error('Failed to update follow status')
    }
    setLoadingFollow(false)
  }

  const handleFriendAction = async () => {
    setLoadingFriend(true)
    try {
      if (friend) {
        // Already friends - no action
        toast('You are already friends!')
      } else if (receivedRequest) {
        // Accept the received request
        await acceptFriendReq(receivedRequest.id, profileId, userId)
        toast.success('Friend request accepted!')
      } else if (existingRequest?.status === 'pending') {
        toast('Friend request already sent')
      } else {
        // Send new friend request
        await sendFriendReq(userId, profileId)
      }
    } catch (error) {
      toast.error('Failed to update friend status')
      console.error(error)
    }
    setLoadingFriend(false)
  }

  const getFriendButtonText = () => {
    if (friend) return '✓ Friends'
    if (existingRequest?.status === 'pending') return '⏳ Requested'
    if (receivedRequest) return 'Accept Request'
    return '🤝 Add Friend'
  }

  const getFriendButtonStyle = () => {
    if (friend) return 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400'
    if (existingRequest?.status === 'pending') return 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400'
    if (receivedRequest) return 'bg-blue-500 text-white hover:bg-blue-600'
    return 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6 mb-6">
      <div className="flex flex-col sm:flex-row items-center gap-6">
        {/* Avatar */}
        <Link to={`/profile/${profileId}`}>
          <img
            src={profileUser?.photoURL || `https://ui-avatars.com/api/?name=${profileUser?.displayName || 'User'}&size=128`}
            alt={profileUser?.displayName}
            className="w-24 h-24 sm:w-32 sm:h-32 rounded-full border-4 border-primary-500 object-cover"
          />
        </Link>

        {/* Info */}
        <div className="flex-1 text-center sm:text-left">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            {profileUser?.displayName || 'User'}
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">
            {profileUser?.email}
          </p>
          {profileUser?.bio && (
            <p className="text-gray-600 dark:text-gray-300 mt-2 max-w-lg">
              {profileUser.bio}
            </p>
          )}
        </div>

        {/* Actions */}
        {!isOwnProfile ? (
          <div className="flex flex-col sm:flex-row gap-2">
            <button
              onClick={handleFollow}
              disabled={loadingFollow}
              className={`px-6 py-2 rounded-lg text-sm font-medium transition-colors min-w-[120px] ${
                following
                  ? 'bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-500'
                  : 'bg-primary-500 text-white hover:bg-primary-600'
              } disabled:opacity-50`}
            >
              {loadingFollow ? '...' : following ? 'Following' : 'Follow'}
            </button>
            
            <button
              onClick={handleFriendAction}
              disabled={loadingFriend || existingRequest?.status === 'pending'}
              className={`px-6 py-2 rounded-lg text-sm font-medium transition-colors min-w-[150px] ${getFriendButtonStyle()} disabled:opacity-50`}
            >
              {loadingFriend ? '...' : getFriendButtonText()}
            </button>
          </div>
        ) : (
          <div className="flex gap-2">
            <button
              onClick={() => {
                console.log('Create Post button clicked')
                dispatch(setCreatePostModal(true))
              }}
              className="px-6 py-2 bg-primary-500 text-white rounded-lg text-sm font-medium hover:bg-primary-600 transition-colors"
            >
              📝 Create Post
            </button>
            <button
              onClick={() => {
                console.log('Edit Profile button clicked')
                dispatch(setEditProfileModal(true))
              }}
              className="px-6 py-2 bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-lg text-sm font-medium hover:bg-gray-300 dark:hover:bg-gray-500 transition-colors"
            >
              ✏️ Edit Profile
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

export default ProfileHeader