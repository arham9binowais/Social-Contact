import { store } from '../redux/store'
import { sendFriendRequest, acceptFriendRequest, rejectFriendRequest } from '../firebase/firestore'
import { createNotification } from '../firebase/firestore'
import toast from 'react-hot-toast'

export const sendFriendReq = async (from, to) => {
  try {
    const { users } = store.getState().users
    const fromUser = users.find(u => (u.uid === from) || (u.id === from))
    
    if (!fromUser) {
      toast.error('User not found')
      return
    }
    
    await sendFriendRequest(from, to, {
      displayName: fromUser.displayName || 'User',
      photoURL: fromUser.photoURL || '',
    })
    
    toast.success('Friend request sent!')
  } catch (error) {
    console.error('Error sending friend request:', error)
    toast.error(error.message || 'Failed to send friend request')
  }
}

export const acceptFriendReq = async (requestId, from, to) => {
  try {
    await acceptFriendRequest(requestId, from, to)
    
    const { users } = store.getState().users
    const toUser = users.find(u => (u.uid === to) || (u.id === to))
    
    await createNotification({
      userId: from,
      type: 'friend_accepted',
      message: `${toUser?.displayName || 'Someone'} accepted your friend request`,
      from: to,
    })
    
    toast.success('Friend request accepted!')
  } catch (error) {
    console.error('Error accepting friend request:', error)
    toast.error('Failed to accept friend request')
  }
}

export const rejectFriendReq = async (requestId, from, to) => {
  try {
    await rejectFriendRequest(requestId)
    
    const { users } = store.getState().users
    const toUser = users.find(u => (u.uid === to) || (u.id === to))
    
    await createNotification({
      userId: from,
      type: 'friend_rejected',
      message: `${toUser?.displayName || 'Someone'} rejected your friend request`,
      from: to,
    })
    
    toast.success('Friend request rejected')
  } catch (error) {
    console.error('Error rejecting friend request:', error)
    toast.error('Failed to reject friend request')
  }
}

export const removeFriendFromList = async (userId, friendId) => {
  try {
    const { removeFriend } = await import('../firebase/firestore')
    await removeFriend(userId, friendId)
    toast.success('Friend removed')
  } catch (error) {
    console.error('Error removing friend:', error)
    toast.error('Failed to remove friend')
  }
}