import { useSelector, useDispatch } from 'react-redux'
import { setCommentsModal } from '../../redux/slices/uiSlice'
import CommentSection from '../post/CommentSection'

const CommentsModal = () => {
  const { commentsModalOpen } = useSelector((state) => state.ui)
  const dispatch = useDispatch()

  if (!commentsModalOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-lg max-h-[80vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">Comments</h2>
            <button
              onClick={() => dispatch(setCommentsModal(null))}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors"
            >
              <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          <CommentSection postId={commentsModalOpen} />
        </div>
      </div>
    </div>
  )
}

export default CommentsModal