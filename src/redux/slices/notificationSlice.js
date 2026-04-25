import { createSlice } from '@reduxjs/toolkit'

const notificationSlice = createSlice({
  name: 'notifications',
  initialState: {
    notifications: [],
    loading: false,
    error: null,
  },
  reducers: {
    setNotifications: (state, action) => {
      state.notifications = action.payload
    },
    addNotificationLocal: (state, action) => {
      state.notifications.unshift(action.payload)
    },
    markAsReadLocal: (state, action) => {
      const notification = state.notifications.find(n => n.id === action.payload)
      if (notification) {
        notification.read = true
      }
    },
    markAllAsReadLocal: (state) => {
      state.notifications.forEach(n => {
        n.read = true
      })
    },
  },
})

export const { setNotifications, addNotificationLocal, markAsReadLocal, markAllAsReadLocal } = notificationSlice.actions
export default notificationSlice.reducer