import { createSlice } from '@reduxjs/toolkit'

const userSlice = createSlice({
  name: 'users',
  initialState: {
    users: [],
    subscriptions: {},
    subscribers: {},
    recentSearches: JSON.parse(localStorage.getItem('recentSearches') || '[]'),
    loading: false,
    error: null,
  },
  reducers: {
    setUsers: (state, action) => {
      state.users = action.payload
      state.loading = false
      
      // Build subscriptions and subscribers maps
      const subscriptions = {}
      const subscribers = {}
      action.payload.forEach(user => {
        const userId = user.uid || user.id
        if (user.subscriptions) {
          subscriptions[userId] = user.subscriptions
        }
        if (user.subscribers) {
          subscribers[userId] = user.subscribers
        }
      })
      state.subscriptions = subscriptions
      state.subscribers = subscribers
    },
    setSubscriptions: (state, action) => {
      const { userId, subscriptions } = action.payload
      state.subscriptions[userId] = subscriptions
    },
    setSubscribers: (state, action) => {
      const { userId, subscribers } = action.payload
      state.subscribers[userId] = subscribers
    },
    addRecentSearch: (state, action) => {
      const search = action.payload
      state.recentSearches = state.recentSearches.filter(s => s !== search)
      state.recentSearches.unshift(search)
      if (state.recentSearches.length > 10) state.recentSearches.pop()
      localStorage.setItem('recentSearches', JSON.stringify(state.recentSearches))
    },
    setUserLoading: (state, action) => {
      state.loading = action.payload
    },
    setUserError: (state, action) => {
      state.error = action.payload
      state.loading = false
    },
  },
})

export const { 
  setUsers, setSubscriptions, setSubscribers, 
  addRecentSearch, setUserLoading, setUserError 
} = userSlice.actions
export default userSlice.reducer