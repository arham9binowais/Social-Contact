import { useState, useEffect } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { setEditProfileModal } from '../../redux/slices/uiSlice'
import { updateUserProfile } from '../../firebase/firestore'
import toast from 'react-hot-toast'

const EditProfileModal = () => {
  const { user } = useSelector((state) => state.auth)
  const { editProfileModalOpen } = useSelector((state) => state.ui)
  const { users } = useSelector((state) => state.users)
  const dispatch = useDispatch()

  const currentUser = users.find(u => (u.uid === user?.uid) || (u.id === user?.uid)) || user

  const [displayName, setDisplayName] = useState('')
  const [bio, setBio] = useState('')
  const [photoURL, setPhotoURL] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (currentUser) {
      setDisplayName(currentUser.displayName || '')
      setBio(currentUser.bio || '')
      setPhotoURL(currentUser.photoURL || '')
    }
  }, [currentUser, editProfileModalOpen])

  // Debug log
  console.log('EditProfileModal - isOpen:', editProfileModalOpen)

  if (!editProfileModalOpen) return null

  const handleClose = (e) => {
    if (e) e.stopPropagation()
    dispatch(setEditProfileModal(false))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      await updateUserProfile(user.uid, {
        displayName: displayName.trim(),
        bio: bio.trim(),
        photoURL: photoURL.trim() || `https://ui-avatars.com/api/?name=${displayName.trim()}&background=random`,
      })

      toast.success('Profile updated successfully!')
      handleClose()
    } catch (error) {
      toast.error('Failed to update profile')
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  const handlePhotoFileSelect = (e) => {
    const file = e.target.files[0]
    if (file) {
      // Create a temporary URL for preview
      const url = URL.createObjectURL(file)
      setPhotoURL(url)
      
      // Note: In production, you would upload to Firebase Storage here
      toast.success('Photo selected! (For production, upload to storage)')
    }
  }

  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget) {
      handleClose()
    }
  }

  return (
    <div 
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black bg-opacity-50 p-4"
      onClick={handleOverlayClick}
    >
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-md animate-in zoom-in">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Edit Profile</h2>
            <button
              onClick={handleClose}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors"
              aria-label="Close modal"
            >
              <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Photo Preview */}
            <div className="flex justify-center mb-4">
              <div className="relative">
                <img
                  src={photoURL || `https://ui-avatars.com/api/?name=${displayName || 'User'}&background=random&size=128`}
                  alt="Profile"
                  className="w-24 h-24 rounded-full border-4 border-primary-500 object-cover"
                />
                <label className="absolute bottom-0 right-0 bg-primary-500 text-white p-1.5 rounded-full cursor-pointer hover:bg-primary-600 transition-colors">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoFileSelect}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            {/* Photo URL */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Photo URL
              </label>
              <input
                type="text"
                value={photoURL}
                onChange={(e) => setPhotoURL(e.target.value)}
                placeholder="Enter photo URL or upload above"
                className="input-field"
              />
            </div>

            {/* Display Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Display Name *
              </label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                required
                className="input-field"
                placeholder="Your display name"
              />
            </div>

            {/* Bio */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Bio
              </label>
              <textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Tell us about yourself..."
                rows={4}
                maxLength={200}
                className="input-field resize-none"
              />
              <p className="text-xs text-gray-400 mt-1">{bio.length}/200</p>
            </div>

            {/* Buttons */}
            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={handleClose}
                className="flex-1 btn-secondary"
                disabled={loading}
              >
                Cancel
              </button>
              <button 
                type="submit" 
                className="flex-1 btn-primary"
                disabled={loading}
              >
                {loading ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

export default EditProfileModal