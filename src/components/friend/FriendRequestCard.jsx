import { useSelector } from 'react-redux'
import { acceptFriendReq, rejectFriendReq } from '../../services/friendService'
import { timeAgo } from '../../utils/helpers'

const FriendRequestCard = ({ request }) => {
  const { users } = useSelector((state) => state.users)
  const fromUser = users.find(u => u.uid === request.from)

  if (!fromUser) return null

  const handleAccept = () => {
    acceptFriendReq(request.from, request.to)
  }

  const handleReject = () => {
    rejectFriendReq(request.from, request.to)
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4">
      <div className="flex items-center gap-3">
        <img
          src={fromUser.photoURL || `https://ui-avatars.com/api/?name=${fromUser.displayName}`}
          alt={fromUser.displayName}
          className="w-12 h-12 rounded-full"
        />
        <div className="flex-1">
          <h4 className="font-semibold text-gray-900 dark:text-white text-sm">
            {fromUser.displayName}
          </h4>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            {fromUser.email}
          </p>
          <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
            {timeAgo(request.timestamp)}
          </p>
        </div>
      </div>
      
      {request.status === 'pending' && (
        <div className="flex gap-2 mt-3">
          <button
            onClick={handleAccept}
            className="flex-1 px-3 py-2 bg-green-500 text-white rounded-lg text-sm font-medium hover:bg-green-600 transition-colors"
          >
            Accept
          </button>
          <button
            onClick={handleReject}
            className="flex-1 px-3 py-2 bg-red-500 text-white rounded-lg text-sm font-medium hover:bg-red-600 transition-colors"
          >
            Reject
          </button>
        </div>
      )}
      
      {request.status === 'accepted' && (
        <p className="text-green-500 text-sm font-medium mt-2">Accepted ✓</p>
      )}
      
      {request.status === 'rejected' && (
        <p className="text-red-500 text-sm font-medium mt-2">Rejected ✗</p>
      )}
    </div>
  )
}

export default FriendRequestCard