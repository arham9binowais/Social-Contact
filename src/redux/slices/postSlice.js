import { createSlice } from '@reduxjs/toolkit'

const postSlice = createSlice({
  name: 'posts',
  initialState: {
    posts: [],
    likedPosts: {},
    savedPosts: {},
    comments: {},
    loading: false,
    error: null,
  },
  reducers: {
    setPosts: (state, action) => {
      state.posts = action.payload
      state.loading = false
    },
    addPost: (state, action) => {
      state.posts.unshift(action.payload)
    },
    removePost: (state, action) => {
      state.posts = state.posts.filter(post => post.id !== action.payload)
    },
    updatePost: (state, action) => {
      const { postId, updates } = action.payload
      const index = state.posts.findIndex(post => post.id === postId)
      if (index !== -1) {
        state.posts[index] = { ...state.posts[index], ...updates }
      }
    },
    setLikedPosts: (state, action) => {
      state.likedPosts = action.payload
    },
    setSavedPosts: (state, action) => {
      state.savedPosts = action.payload
    },
    setComments: (state, action) => {
      const { postId, comments } = action.payload
      state.comments[postId] = comments
    },
    setLoading: (state, action) => {
      state.loading = action.payload
    },
    setError: (state, action) => {
      state.error = action.payload
      state.loading = false
    },
  },
})

export const { 
  setPosts, addPost, removePost, updatePost, 
  setLikedPosts, setSavedPosts, setComments,
  setLoading, setError 
} = postSlice.actions
export default postSlice.reducer