import { formatDistanceToNow } from 'date-fns'

export const timeAgo = (timestamp) => {
  try {
    if (!timestamp) return 'just now'
    
    let date
    if (timestamp instanceof Date) {
      date = timestamp
    } else if (timestamp.toDate && typeof timestamp.toDate === 'function') {
      date = timestamp.toDate()
    } else if (typeof timestamp === 'string' || typeof timestamp === 'number') {
      date = new Date(timestamp)
    } else {
      return 'just now'
    }
    
    return formatDistanceToNow(date, { addSuffix: true })
  } catch (error) {
    return 'just now'
  }
}

export const generateId = () => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 9)
}

export const getUserById = (userId, users) => {
  return users?.find(user => (user.uid === userId) || (user.id === userId))
}

export const getPostLikes = (postId, likedPosts) => {
  return likedPosts?.[postId] || []
}

export const isPostLiked = (postId, userId, likedPosts) => {
  return (likedPosts?.[postId] || []).includes(userId)
}

export const isPostSaved = (postId, userId, savedPosts) => {
  return (savedPosts?.[postId] || []).includes(userId)
}

export const isFollowing = (userId, targetUserId, subscriptions) => {
  if (!userId || !targetUserId) return false
  return (subscriptions?.[userId] || []).includes(targetUserId)
}

export const isFriend = (userId, friendId, friends) => {
  if (!userId || !friendId) return false
  return (friends?.[userId] || []).includes(friendId)
}

export const getChatId = (userId1, userId2) => {
  return [userId1, userId2].sort().join('_')
}