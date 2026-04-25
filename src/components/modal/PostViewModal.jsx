import { useSelector, useDispatch } from 'react-redux'
import { setPostViewModal } from '../../redux/slices/uiSlice'
import { useState, useRef } from 'react'

const PostViewModal = () => {
  const { postViewModal } = useSelector((state) => state.ui)
  const dispatch = useDispatch()
  const [imageLoaded, setImageLoaded] = useState(false)
  const [imageError, setImageError] = useState(false)
  const [videoError, setVideoError] = useState(false)
  const videoRef = useRef(null)

  if (!postViewModal) return null

  const post = postViewModal

  const handleClose = () => {
    dispatch(setPostViewModal(null))
    setImageLoaded(false)
    setImageError(false)
    setVideoError(false)
  }

  return (
    <div 
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black bg-opacity-95 p-4"
      onClick={handleClose}
    >
      <div 
        className="relative max-w-5xl max-h-[95vh] w-full"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={handleClose}
          className="absolute -top-12 right-0 text-white hover:text-gray-300 text-3xl z-10 p-2"
        >
          ✕
        </button>

        {/* User Info */}
        <div className="absolute top-0 left-0 right-0 flex items-center gap-3 p-4 bg-gradient-to-b from-black/60 to-transparent z-10 rounded-t-lg">
          <img
            src={post.userPhoto || `https://ui-avatars.com/api/?name=${encodeURIComponent(post.userName || 'User')}&background=random`}
            alt={post.userName}
            className="w-10 h-10 rounded-full border-2 border-white"
          />
          <div className="text-white">
            <h4 className="font-semibold text-sm">{post.userName}</h4>
          </div>
        </div>

        {/* Media */}
        <div className="flex items-center justify-center" style={{ minHeight: '300px' }}>
          {post.mediaType === 'video' ? (
            videoError ? (
              <div className="text-center text-white p-10">
                <span className="text-5xl block mb-4">⚠️</span>
                <p className="text-lg font-medium mb-2">Video could not be loaded</p>
                <p className="text-sm text-gray-400 mb-4">The video source might be invalid or unavailable</p>
                <a
                  href={post.mediaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-6 py-2 bg-white text-black rounded-full font-medium hover:bg-gray-200 transition-colors"
                >
                  Open Video Link
                </a>
              </div>
            ) : (
              <video
                ref={videoRef}
                src={post.mediaUrl}
                poster={post.posterUrl}
                controls
                autoPlay
                className="max-w-full max-h-[80vh] rounded-lg"
                style={{ backgroundColor: '#000' }}
                onError={() => setVideoError(true)}
              >
                <p>Your browser doesn't support HTML5 video.
                  <a href={post.mediaUrl}>Download video</a>
                </p>
              </video>
            )
          ) : (
            <>
              {!imageLoaded && !imageError && (
                <div className="flex items-center justify-center p-20">
                  <div className="w-12 h-12 border-4 border-white border-t-transparent rounded-full animate-spin" />
                </div>
              )}
              {imageError && (
                <div className="text-center text-white p-20">
                  <span className="text-6xl block mb-4">🖼️</span>
                  <p className="text-lg">Image could not be loaded</p>
                  <a
                    href={post.mediaUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-400 hover:underline mt-2 block"
                  >
                    Open image link
                  </a>
                </div>
              )}
              <img
                src={post.mediaUrl}
                alt={post.description || 'Post image'}
                className={`max-w-full max-h-[85vh] rounded-lg object-contain ${imageLoaded ? 'block' : 'hidden'}`}
                onLoad={() => setImageLoaded(true)}
                onError={() => setImageError(true)}
              />
            </>
          )}
        </div>

        {/* Description */}
        {post.description && (
          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-6 rounded-b-lg">
            <p className="text-white text-sm whitespace-pre-wrap break-words">{post.description}</p>
          </div>
        )}
      </div>
    </div>
  )
}

export default PostViewModal