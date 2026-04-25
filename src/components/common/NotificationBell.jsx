import { useState, useRef, useEffect } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { setChatOpen } from '../../redux/slices/uiSlice'
import { timeAgo } from '../../utils/helpers'
import toast from 'react-hot-toast'

const NotificationBell = () => {
  const [isOpen, setIsOpen] = useState(false)
  const { notifications } = useSelector((state) => state.notifications)
  const { user } = useSelector((state) => state.auth)
  const dropdownRef = useRef(null)
  const navigate = useNavigate()
  const dispatch = useDispatch()

  const unreadCount = notifications?.filter(n => !n.read).length || 0

  // Debug: Log notifications
  useEffect(() => {
    console.log('NotificationBell - notifications updated:', notifications?.length, 'unread:', unreadCount)
  }, [notifications, unreadCount])

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleMarkRead = async (notificationId) => {
    try {
      const { markNotificationRead } = await import('../../firebase/firestore')
      await markNotificationRead(notificationId)
    } catch (error) {
      console.error('Error marking notification read:', error)
    }
  }

  const handleMarkAllRead = async () => {
    try {
      const { markAllNotificationsRead } = await import('../../firebase/firestore')
      if (user) {
        await markAllNotificationsRead(user.uid)
        toast.success('All notifications marked as read')
      }
    } catch (error) {
      console.error('Error marking all read:', error)
    }
  }

  const handleNotificationClick = async (notification) => {
    // Mark as read
    await handleMarkRead(notification.id)
    setIsOpen(false)
    
    console.log('Notification clicked:', notification.type, notification)
    
    switch (notification.type) {
      case 'new_message':
        // Open chat with the sender
        if (notification.from) {
          console.log('Opening chat with:', notification.from)
          dispatch(setChatOpen(notification.from))
          navigate('/find-friend')
        }
        break
      
      case 'friend_request':
      case 'friend_accepted':
      case 'friend_rejected':
        navigate('/find-friend')
        break
      
      case 'new_follower':
        if (notification.from) {
          navigate(`/profile/${notification.from}`)
        }
        break
      
      case 'post_liked':
      case 'post_commented':
        navigate('/')
        break
      
      default:
        if (notification.from) {
          navigate(`/profile/${notification.from}`)
        }
    }
  }

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'new_message': return '💬'
      case 'friend_request': return '🤝'
      case 'friend_accepted': return '✅'
      case 'friend_rejected': return '❌'
      case 'new_follower': return '👤'
      case 'post_liked': return '❤️'
      case 'post_commented': return '💭'
      default: return '🔔'
    }
  }

  const getTimeForNotification = (notification) => {
    if (notification.timestamp) {
      return timeAgo(notification.timestamp)
    }
    if (notification.createdAt?.toDate) {
      return timeAgo(notification.createdAt.toDate())
    }
    if (notification.createdAt?.seconds) {
      return timeAgo(new Date(notification.createdAt.seconds * 1000))
    }
    return timeAgo(new Date())
  }

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
        title="Notifications"
      >
        <svg className="w-6 h-6 text-gray-600 dark:text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
        </svg>
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 inline-flex items-center justify-center px-1.5 py-0.5 text-xs font-bold leading-none text-white bg-red-500 rounded-full min-w-[20px]">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white dark:bg-gray-800 rounded-lg shadow-xl border border-gray-200 dark:border-gray-700 z-50 max-h-[80vh] flex flex-col">
          {/* Header */}
          <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center flex-shrink-0">
            <h3 className="font-semibold text-gray-900 dark:text-white">
              Notifications
              {unreadCount > 0 && (
                <span className="ml-2 text-sm font-normal text-gray-500">
                  ({unreadCount} new)
                </span>
              )}
            </h3>
            {unreadCount > 0 && (
              <button
                onClick={handleMarkAllRead}
                className="text-sm text-primary-500 hover:text-primary-600 font-medium"
              >
                Mark all read
              </button>
            )}
          </div>
          
          {/* Notifications List */}
          <div className="overflow-y-auto flex-1">
            {!notifications || notifications.length === 0 ? (
              <div className="p-8 text-center text-gray-500 dark:text-gray-400">
                <span className="text-4xl block mb-3">🔔</span>
                <p className="font-medium">No notifications yet</p>
                <p className="text-sm mt-1">When you get notifications, they'll show up here</p>
              </div>
            ) : (
              notifications.map(notification => (
                <div
                  key={notification.id}
                  onClick={() => handleNotificationClick(notification)}
                  className={`p-4 border-b border-gray-100 dark:border-gray-700 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors ${
                    !notification.read ? 'bg-primary-50/50 dark:bg-primary-900/5' : ''
                  }`}
                >
                  <div className="flex gap-3">
                    <span className="text-2xl flex-shrink-0">
                      {getNotificationIcon(notification.type)}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className={`text-sm line-clamp-2 break-words ${
                        !notification.read 
                          ? 'text-gray-900 dark:text-white font-medium' 
                          : 'text-gray-600 dark:text-gray-400'
                      }`}>
                        {notification.message}
                      </p>
                      <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                        {getTimeForNotification(notification)}
                      </p>
                    </div>
                    {!notification.read && (
                      <div className="w-2.5 h-2.5 bg-primary-500 rounded-full flex-shrink-0 mt-1.5" />
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default NotificationBell