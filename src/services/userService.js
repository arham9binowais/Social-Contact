import { store } from '../redux/store'
import { updateUserAsync } from '../redux/slices/userSlice'
import { toggleSubscription } from '../firebase/firestore'
import toast from 'react-hot-toast'

export const updateProfile = (uid, updates) => {
  store.dispatch(updateUserAsync({ uid, updates }))
  toast.success('Profile updated!')
}

export const toggleFollow = async (userId, targetUserId) => {
  const subscribed = await toggleSubscription(userId, targetUserId)
  toast.success(subscribed ? 'Following' : 'Unfollowed')
  return subscribed
}