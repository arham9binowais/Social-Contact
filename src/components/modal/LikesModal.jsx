import { useSelector, useDispatch } from 'react-redux'
import { setLikesModal } from '../../redux/slices/uiSlice'
import { Link } from 'react-router-dom'

const LikesModal = () => {
  const { likesModalOpen } = useSelector((state) => state.ui)
  const { likedPosts } = useSelector((state) => state.posts)
  const { users } = useSelector((state) => state.users)
  const dispatch = useDispatch()

  if (!likesModalOpen) return null

  const likes = likedPosts[likesModalOpen] || []
  const likedUsers = users.filter(u => likes.includes(u.uid))

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-md max-h-[80vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              Likes ({likes.length})
            </h2>
            <button
              onClick={() => dispatch(setLikesModal(null))}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors"
            >
              <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {likedUsers.length === 0 ? (
            <p className="text-center text-gray-500 dark:text-gray-400 py-8">
              No likes yet
            </p>
          ) : (
            <div className="space-y-3">
              {likedUsers.map(user => (
                <Link
                  key={user.uid}
                  to={`/profile/${user.uid}`}
                  onClick={() => dispatch(setLikesModal(null))}
                  className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                >
                  <img
                    src={user.photoURL || `https://ui-avatars.com/api/?name=${user.displayName}`}
                    alt={user.displayName}
                    className="w-10 h-10 rounded-full"
                  />
                  <div>
                    <div className="font-medium text-gray-900 dark:text-white text-sm">
                      {user.displayName}
                    </div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">
                      {user.email}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default LikesModal