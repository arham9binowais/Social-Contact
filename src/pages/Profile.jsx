import { useState } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { useParams } from 'react-router-dom'
import ProfileHeader from '../components/profile/ProfileHeader'
import ProfileTabs from '../components/profile/ProfileTabs'
import UserPosts from '../components/profile/UserPosts'
import LikedPosts from '../components/profile/LikedPosts'
import SavedPosts from '../components/profile/SavedPosts'
import UserStats from '../components/profile/UserStats'
import { setCreatePostModal, setEditProfileModal } from '../redux/slices/uiSlice'
import { PROFILE_TABS } from '../utils/constants'

const Profile = () => {
  const { userId } = useParams()
  const { user } = useSelector((state) => state.auth)
  const { users } = useSelector((state) => state.users)
  const dispatch = useDispatch()
  const [activeTab, setActiveTab] = useState(PROFILE_TABS.POSTS)

  const profileUser = userId 
    ? users.find(u => u.uid === userId || u.id === userId) || user
    : user

  const isOwnProfile = user?.uid === profileUser?.uid || user?.uid === profileUser?.id

  if (!profileUser) {
    return (
      <div className="text-center py-12">
        <div className="text-6xl mb-4">🔍</div>
        <h2 className="text-2xl font-bold text-gray-600 dark:text-gray-400">User not found</h2>
        <p className="text-gray-500 dark:text-gray-500 mt-2">
          This user may have deleted their account
        </p>
      </div>
    )
  }

  return (
    <div className="w-full max-w-4xl mx-auto">
      {/* Profile Header */}
      <ProfileHeader user={profileUser} isOwnProfile={isOwnProfile} />

      {/* Action Buttons (only for own profile) */}
      {isOwnProfile && (
        <div className="flex gap-4 mb-6">
          <button
            onClick={() => dispatch(setCreatePostModal(true))}
            className="btn-primary flex-1 flex items-center justify-center gap-2"
          >
            <span>📝</span>
            Create Post
          </button>
          <button
            onClick={() => dispatch(setEditProfileModal(true))}
            className="btn-secondary flex-1 flex items-center justify-center gap-2"
          >
            <span>✏️</span>
            Edit Profile
          </button>
        </div>
      )}

      {/* User Stats */}
      <UserStats user={profileUser} />

      {/* Tabs */}
      <ProfileTabs activeTab={activeTab} setActiveTab={setActiveTab} />

      {/* Tab Content */}
      <div className="mt-6">
        {activeTab === PROFILE_TABS.POSTS && <UserPosts userId={profileUser.uid || profileUser.id} />}
        {activeTab === PROFILE_TABS.LIKED && <LikedPosts userId={profileUser.uid || profileUser.id} />}
        {activeTab === PROFILE_TABS.SAVED && <SavedPosts userId={profileUser.uid || profileUser.id} />}
      </div>
    </div>
  )
}

export default Profile