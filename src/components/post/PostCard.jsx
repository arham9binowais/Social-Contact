import { useState, useRef } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { Link } from 'react-router-dom'
import { setCommentsModal, setLikesModal, setPostViewModal } from '../../redux/slices/uiSlice'
import LikeButton from './LikeButton'
import ShareButton from './ShareButton'
import SaveButton from './SaveButton'
import { timeAgo, isFollowing } from '../../utils/helpers'
import { toggleLike, toggleSave, deletePost } from '../../firebase/firestore'
import { toggleSubscription } from '../../firebase/firestore'
import { removePost } from '../../redux/slices/postSlice'
import toast from 'react-hot-toast'

const PostCard = ({ post, compact = false }) => {
  const { user } = useSelector((state) => state.auth)
  const { likedPosts, savedPosts, comments } = useSelector((state) => state.posts)
  const { subscriptions } = useSelector((state) => state.users)
  const dispatch = useDispatch()
  const [isLiking, setIsLiking] = useState(false)
  const [imageError, setImageError] = useState(false)
  const [videoError, setVideoError] = useState(false)
  const [videoLoading, setVideoLoading] = useState(true)
  const videoRef = useRef(null)

  const postUserId = post.userId
  const currentUserId = user?.uid

  const likesList = likedPosts[post.id] || []
  const isLiked = likesList.includes(currentUserId)
  const savedList = savedPosts[post.id] || []
  const isSaved = savedList.includes(currentUserId)
  const following = isFollowing(currentUserId, postUserId, subscriptions)
  const likesCount = likesList.length
  const commentsCount = (comments[post.id] || []).length
  const isOwner = currentUserId === postUserId

  const handleLike = async () => {
    if (isLiking) return
    setIsLiking(true)
    try {
      await toggleLike(post.id, currentUserId)
    } catch (error) {
      toast.error('Failed to update like')
    }
    setIsLiking(false)
  }

  const handleSave = async () => {
    try {
      await toggleSave(post.id, currentUserId)
      toast.success(isSaved ? 'Post removed from saved' : 'Post saved')
    } catch (error) {
      toast.error('Failed to save post')
    }
  }

  const handleFollow = async () => {
    try {
      await toggleSubscription(currentUserId, postUserId)
    } catch (error) {
      toast.error('Failed to update follow')
    }
  }

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this post?')) {
      try {
        await deletePost(post.id)
        dispatch(removePost(post.id))
        toast.success('Post deleted')
      } catch (error) {
        toast.error('Failed to delete post')
      }
    }
  }

  const handleShare = () => {
    const currentUrl = window.location.origin + window.location.pathname
    if (navigator.share) {
      navigator.share({
        title: `Post by ${post.userName}`,
        text: post.description || 'Check out this post',
        url: currentUrl,
      }).catch(() => {})
    } else {
      navigator.clipboard.writeText(currentUrl).then(() => {
        toast.success('Link copied!')
      }).catch(() => {
        toast.success('Link copied!')
      })
    }
  }

  const handleVideoLoad = () => {
    setVideoLoading(false)
    setVideoError(false)
  }

  const handleVideoError = () => {
    setVideoLoading(false)
    setVideoError(true)
    console.error('Video failed to load:', post.mediaUrl)
  }

  const handleRetryVideo = () => {
    setVideoError(false)
    setVideoLoading(true)
    if (videoRef.current) {
      videoRef.current.load()
    }
  }

  return (
    <div className={`bg-white dark:bg-gray-800 rounded-xl shadow-md overflow-hidden transition-shadow hover:shadow-lg ${compact ? '' : 'mb-4'}`}>
      {/* Post Header */}
      <div className="p-4 flex items-center justify-between">
        <Link to={`/profile/${postUserId}`} className="flex items-center gap-3 flex-1 min-w-0">
          <img
            src={post.userPhoto || `https://ui-avatars.com/api/?name=${encodeURIComponent(post.userName || 'User')}&background=random`}
            alt={post.userName}
            className="w-10 h-10 rounded-full object-cover flex-shrink-0 border-2 border-gray-200 dark:border-gray-700"
            onError={(e) => {
              e.target.src = `https://ui-avatars.com/api/?name=User&background=random`
            }}
          />
          <div className="min-w-0">
            <h4 className="font-semibold text-gray-900 dark:text-white text-sm truncate">
              {post.userName || 'User'}
            </h4>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {timeAgo(post.createdAt?.toDate?.() || post.createdAt || new Date())}
            </p>
          </div>
        </Link>
        
        <div className="flex items-center gap-2 ml-2">
          {!isOwner && (
            <button
              onClick={handleFollow}
              className={`px-3 py-1 text-xs rounded-full font-medium transition-colors flex-shrink-0 ${
                following
                  ? 'bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-300'
                  : 'bg-primary-500 text-white hover:bg-primary-600'
              }`}
            >
              {following ? 'Following' : 'Follow'}
            </button>
          )}
          {isOwner && (
            <button
              onClick={handleDelete}
              className="p-2 text-gray-400 hover:text-red-500 rounded-full hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
              title="Delete post"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          )}
        </div>
      </div>

      {/* Post Description */}
      {post.description && (
        <div className="px-4 pb-3">
          <p className="text-gray-800 dark:text-gray-200 text-sm whitespace-pre-wrap break-words">
            {post.description}
          </p>
        </div>
      )}

      {/* Post Media */}
      {post.mediaUrl && (
        <div className="relative bg-black">
          {post.mediaType === 'video' ? (
            <div className="relative w-full bg-black" style={{ minHeight: '200px' }}>
              {/* Loading indicator */}
              {videoLoading && !videoError && (
                <div className="absolute inset-0 flex items-center justify-center z-10">
                  <div className="w-12 h-12 border-4 border-white border-t-transparent rounded-full animate-spin" />
                </div>
              )}
              
              {/* Error state */}
              {videoError && (
                <div className="absolute inset-0 flex flex-col items-center justify-center z-10 text-white p-4">
                  <span className="text-4xl mb-2">⚠️</span>
                  <p className="text-sm font-medium mb-1">Video could not be loaded</p>
                  <p className="text-xs text-gray-400 mb-3">The video source might be invalid</p>
                  <button
                    onClick={handleRetryVideo}
                    className="px-4 py-1.5 bg-white text-black rounded-full text-sm font-medium hover:bg-gray-200 transition-colors"
                  >
                    Retry
                  </button>
                  <a
                    href={post.mediaUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-blue-400 hover:underline mt-2"
                  >
                    Open video link
                  </a>
                </div>
              )}
              
              <video
                ref={videoRef}
                src={post.mediaUrl}
                poster={post.posterUrl || ''}
                className="w-full max-h-[500px] object-contain"
                controls
                preload="metadata"
                playsInline
                onLoadedData={handleVideoLoad}
                onError={handleVideoError}
                onClick={(e) => e.stopPropagation()}
              >
                <p>Your browser doesn't support HTML5 video. 
                  <a href={post.mediaUrl} target="_blank" rel="noopener noreferrer">Download video</a>
                </p>
              </video>
            </div>
          ) : (
            <div>
              {!imageError ? (
                <img
                  src={post.mediaUrl}
                  alt={post.description || 'Post image'}
                  className="w-full max-h-[500px] object-cover cursor-pointer"
                  loading="lazy"
                  onClick={() => dispatch(setPostViewModal(post))}
                  onError={() => setImageError(true)}
                />
              ) : (
                <div className="p-8 text-center">
                  <span className="text-4xl text-gray-400 block mb-2">🖼️</span>
                  <p className="text-sm text-gray-400">Image could not be loaded</p>
                  <a
                    href={post.mediaUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-blue-400 hover:underline mt-1 block"
                  >
                    Open image link
                  </a>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Post Actions */}
      <div className="px-4 pb-3 pt-2">
        <div className="flex items-center justify-between text-sm text-gray-500 dark:text-gray-400 mb-2">
          <button
            onClick={() => dispatch(setLikesModal(post.id))}
            className="hover:underline"
          >
            {likesCount > 0 ? `${likesCount} like${likesCount !== 1 ? 's' : ''}` : ''}
          </button>
          <button
            onClick={() => dispatch(setCommentsModal(post.id))}
            className="hover:underline"
          >
            {commentsCount > 0 ? `${commentsCount} comment${commentsCount !== 1 ? 's' : ''}` : ''}
          </button>
        </div>

        <div className="flex items-center justify-between border-t border-gray-100 dark:border-gray-700 pt-2">
          <LikeButton isLiked={isLiked} onLike={handleLike} disabled={isLiking} />
          <button
            onClick={() => dispatch(setCommentsModal(post.id))}
            className="flex items-center gap-1 px-3 py-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-gray-600 dark:text-gray-400"
          >
            <span className="text-lg">💬</span>
            <span className="hidden sm:inline text-sm">Comment</span>
          </button>
          <ShareButton onShare={handleShare} />
          <SaveButton isSaved={isSaved} onSave={handleSave} />
        </div>
      </div>
    </div>
  )
}

export default PostCard