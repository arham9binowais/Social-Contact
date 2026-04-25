import { store } from '../redux/store'
import { addNotification, markAsRead, markAllAsRead } from '../redux/slices/notificationSlice'

export const createNotification = (notification) => {
  store.dispatch(addNotification(notification))
}

export const readNotification = (id) => {
  store.dispatch(markAsRead(id))
}

export const readAllNotifications = () => {
  store.dispatch(markAllAsRead())
}