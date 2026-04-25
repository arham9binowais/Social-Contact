import { createSlice } from '@reduxjs/toolkit'

const uiSlice = createSlice({
  name: 'ui',
  initialState: {
    sidebarOpen: false, // Changed from true to false
    rightSidebarOpen: false,
    createPostModalOpen: false,
    editProfileModalOpen: false,
    commentsModalOpen: null,
    likesModalOpen: null,
    postViewModal: null,
    chatOpen: null,
  },
  reducers: {
    toggleSidebar: (state) => {
      state.sidebarOpen = !state.sidebarOpen
    },
    setSidebarOpen: (state, action) => {
      state.sidebarOpen = action.payload
    },
    toggleRightSidebar: (state) => {
      state.rightSidebarOpen = !state.rightSidebarOpen
    },
    setCreatePostModal: (state, action) => {
      state.createPostModalOpen = action.payload
    },
    setEditProfileModal: (state, action) => {
      state.editProfileModalOpen = action.payload
    },
    setCommentsModal: (state, action) => {
      state.commentsModalOpen = action.payload
    },
    setLikesModal: (state, action) => {
      state.likesModalOpen = action.payload
    },
    setPostViewModal: (state, action) => {
      state.postViewModal = action.payload
    },
    setChatOpen: (state, action) => {
      state.chatOpen = action.payload
    },
  },
})

export const {
  toggleSidebar, setSidebarOpen, toggleRightSidebar,
  setCreatePostModal, setEditProfileModal,
  setCommentsModal, setLikesModal, setPostViewModal,
  setChatOpen
} = uiSlice.actions
export default uiSlice.reducer