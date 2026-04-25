import { createSlice } from '@reduxjs/toolkit'

const friendSlice = createSlice({
  name: 'friends',
  initialState: {
    friends: {},
    friendRequests: [],
    chats: {},
    loading: false,
    error: null,
  },
  reducers: {
    setFriends: (state, action) => {
      const { userId, friends } = action.payload
      state.friends[userId] = friends
    },
    setFriendRequests: (state, action) => {
      state.friendRequests = action.payload
    },
    addFriendRequest: (state, action) => {
      state.friendRequests.push(action.payload)
    },
    updateFriendRequest: (state, action) => {
      const { requestId, updates } = action.payload
      const index = state.friendRequests.findIndex(r => r.id === requestId)
      if (index !== -1) {
        state.friendRequests[index] = { ...state.friendRequests[index], ...updates }
      }
    },
    removeFriendRequest: (state, action) => {
      state.friendRequests = state.friendRequests.filter(r => r.id !== action.payload)
    },
    setChatMessages: (state, action) => {
      const { chatId, messages } = action.payload
      state.chats[chatId] = messages
    },
    addChatMessage: (state, action) => {
      const { chatId, message } = action.payload
      if (!state.chats[chatId]) {
        state.chats[chatId] = []
      }
      state.chats[chatId].push(message)
    },
    setFriendLoading: (state, action) => {
      state.loading = action.payload
    },
    setFriendError: (state, action) => {
      state.error = action.payload
      state.loading = false
    },
  },
})

export const { 
  setFriends, setFriendRequests, addFriendRequest,
  updateFriendRequest, removeFriendRequest,
  setChatMessages, addChatMessage,
  setFriendLoading, setFriendError
} = friendSlice.actions
export default friendSlice.reducer