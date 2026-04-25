import { useState } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { setCreatePostModal } from '../../redux/slices/uiSlice'
import ImagePostForm from './ImagePostForm'
import VideoPostForm from './VideoPostForm'
import CameraPostForm from './CameraPostForm'
import toast from 'react-hot-toast'

const CreatePostModal = () => {
  const [activeTab, setActiveTab] = useState('image')
  const { createPostModalOpen } = useSelector((state) => state.ui)
  const { user } = useSelector((state) => state.auth)
  const dispatch = useDispatch()

  // Debug log
  console.log('CreatePostModal - isOpen:', createPostModalOpen)

  if (!createPostModalOpen) return null

  const handleClose = (e) => {
    if (e) e.stopPropagation()
    dispatch(setCreatePostModal(false))
  }

  const handleSubmit = async (postData) => {
    try {
      const { createPost } = await import('../../firebase/firestore')
      await createPost({
        ...postData,
        userId: user.uid,
        userName: user.displayName || user.email,
        userPhoto: user.photoURL,
      })
      toast.success('Post created successfully!')
      handleClose()
    } catch (error) {
      toast.error('Failed to create post')
      console.error(error)
    }
  }

  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget) {
      handleClose()
    }
  }

  const tabs = [
    { id: 'image', label: 'Post Image', icon: '🖼️' },
    { id: 'video', label: 'Post Video', icon: '🎥' },
    { id: 'camera', label: 'Camera', icon: '📷' },
  ]

  return (
    <div 
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black bg-opacity-50 p-4"
      onClick={handleOverlayClick}
    >
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto animate-in zoom-in">
        {/* Header */}
        <div className="sticky top-0 bg-white dark:bg-gray-800 p-6 border-b border-gray-200 dark:border-gray-700 z-10">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Create Post</h2>
            <button
              onClick={handleClose}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors"
              aria-label="Close modal"
            >
              <svg className="w-6 h-6 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Tabs */}
          <div className="flex gap-2">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  activeTab === tab.id
                    ? 'bg-primary-500 text-white shadow-lg'
                    : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                }`}
              >
                <span>{tab.icon}</span>
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="p-6">
          {activeTab === 'image' && <ImagePostForm onSubmit={handleSubmit} />}
          {activeTab === 'video' && <VideoPostForm onSubmit={handleSubmit} />}
          {activeTab === 'camera' && <CameraPostForm onSubmit={handleSubmit} />}
        </div>
      </div>
    </div>
  )
}

export default CreatePostModal