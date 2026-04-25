import { store } from '../redux/store'
import { addPostAsync, deletePostAsync, editPostAsync } from '../redux/slices/postSlice'
import { toggleLike, toggleSave, addComment } from '../firebase/firestore'
import toast from 'react-hot-toast'

export const createNewPost = (postData) => {
  const { user } = store.getState().auth
  const newPost = {
    userId: user.uid,
    userName: user.displayName || user.email,
    userPhoto: user.photoURL,
    ...postData,
  }
  store.dispatch(addPostAsync(newPost))
  toast.success('Post created!')
}

export const removePost = (postId) => {
  store.dispatch(deletePostAsync(postId))
  toast.success('Post deleted')
}

export const updateExistingPost = (postId, updates) => {
  store.dispatch(editPostAsync({ postId, updates }))
  toast.success('Post updated')
}

export const likeUnlikePost = async (postId, userId) => {
  const liked = await toggleLike(postId, userId)
  return liked
}

export const saveUnsavePost = async (postId, userId) => {
  const saved = await toggleSave(postId, userId)
  toast.success(saved ? 'Post saved' : 'Post unsaved')
  return saved
}

export const addCommentToPost = async (postId, userId, userName, text) => {
  const comment = await addComment(postId, {
    userId,
    userName,
    text,
  })
  return comment
}