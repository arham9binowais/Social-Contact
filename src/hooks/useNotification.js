import { useSelector, useDispatch } from 'react-redux'
import { markReadAsync, markAllReadAsync } from '../redux/slices/notificationSlice'

export const useNotification = () => {
  const { notifications } = useSelector((state) => state.notifications)
  const dispatch = useDispatch()

  const unreadCount = notifications.filter(n => !n.read).length

  return {
    notifications,
    unreadCount,
    markReadAsync: (id) => dispatch(markReadAsync(id)),
    markAllReadAsync: () => dispatch(markAllReadAsync()),
  }
}