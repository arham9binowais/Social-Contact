import { useState, useEffect, useRef } from 'react'
import { useSelector } from 'react-redux'
import { addComment as addCommentToFirestore, deleteComment, subscribeToComments } from '../../firebase/firestore'
import { timeAgo } from '../../utils/helpers'
import toast from 'react-hot-toast'

const CommentSection = ({ postId }) => {
  const [newComment, setNewComment] = useState('')
  const [comments, setComments] = useState([])
  const [sending, setSending] = useState(false)
  const [loading, setLoading] = useState(true)
  const { user } = useSelector((state) => state.auth)
  const commentsEndRef = useRef(null)
  const inputRef = useRef(null)

  useEffect(() => {
    if (!postId) {
      setLoading(false)
      return
    }
    
    setLoading(true)
    console.log('Subscribing to comments for post:', postId)
    
    const unsubscribe = subscribeToComments(postId, (newComments) => {
      console.log('Comments received:', newComments.length)
      setComments(newComments)
      setLoading(false)
    })
    
    return () => {
      if (unsubscribe) {
        console.log('Unsubscribing from comments')
        unsubscribe()
      }
    }
  }, [postId])

  useEffect(() => {
    // Scroll to bottom when new comments arrive
    if (commentsEndRef.current) {
      commentsEndRef.current.scrollIntoView({ behavior: 'smooth' })
    }
  }, [comments])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!newComment.trim() || sending || !user) return

    const commentText = newComment.trim()
    setNewComment('')
    setSending(true)

    try {
      console.log('Adding comment:', { postId, text: commentText })
      await addCommentToFirestore(postId, {
        userId: user.uid,
        userName: user.displayName || user.email?.split('@')[0] || 'User',
        text: commentText,
      })
      toast.success('Comment added!')
    } catch (error) {
      console.error('Error adding comment:', error)
      toast.error('Failed to add comment')
      setNewComment(commentText)
    } finally {
      setSending(false)
    }
  }

  const handleDelete = async (commentId) => {
    if (!window.confirm('Delete this comment?')) return
    
    try {
      await deleteComment(commentId)
      toast.success('Comment deleted')
    } catch (error) {
      console.error('Error deleting comment:', error)
      toast.error('Failed to delete comment')
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit(e)
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center py-8">
        <div className="w-6 h-6 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div>
      {/* Comment Form */}
      {user && (
        <form onSubmit={handleSubmit} className="flex gap-2 mb-4">
          <input
            ref={inputRef}
            type="text"
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Write a comment... (Press Enter to send)"
            className="input-field text-sm"
            disabled={sending}
            maxLength={500}
          />
          <button
            type="submit"
            disabled={!newComment.trim() || sending}
            className="px-4 py-2 bg-primary-500 text-white rounded-lg text-sm font-medium hover:bg-primary-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex-shrink-0"
          >
            {sending ? (
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              'Post'
            )}
          </button>
        </form>
      )}

      {/* Comments List */}
      <div className="space-y-3 max-h-80 overflow-y-auto">
        {comments.length === 0 ? (
          <div className="text-center py-6">
            <span className="text-3xl block mb-2">💭</span>
            <p className="text-gray-500 dark:text-gray-400 text-sm">No comments yet</p>
            <p className="text-gray-400 dark:text-gray-500 text-xs mt-1">Be the first to comment!</p>
          </div>
        ) : (
          comments.map((comment, index) => (
            <div key={comment.id || index} className="flex gap-3 group">
              <img
                src={`https://ui-avatars.com/api/?name=${encodeURIComponent(comment.userName || 'User')}&size=32&background=random`}
                alt={comment.userName}
                className="w-8 h-8 rounded-full flex-shrink-0 mt-1"
                onError={(e) => {
                  e.target.src = `https://ui-avatars.com/api/?name=User&size=32`
                }}
              />
              <div className="flex-1 min-w-0">
                <div className="bg-gray-100 dark:bg-gray-700 rounded-2xl px-4 py-2">
                  <div className="flex items-center justify-between gap-2 mb-0.5">
                    <span className="text-sm font-semibold text-gray-900 dark:text-white truncate">
                      {comment.userName || 'User'}
                    </span>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <span className="text-[10px] text-gray-400 dark:text-gray-500">
                        {timeAgo(comment.createdAt?.toDate?.() || comment.createdAt || new Date())}
                      </span>
                      {(comment.userId === user?.uid) && (
                        <button
                          onClick={() => handleDelete(comment.id)}
                          className="text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                          title="Delete comment"
                        >
                          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </button>
                      )}
                    </div>
                  </div>
                  <p className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap break-words">
                    {comment.text}
                  </p>
                </div>
              </div>
            </div>
          ))
        )}
        <div ref={commentsEndRef} />
      </div>
    </div>
  )
}

export default CommentSection