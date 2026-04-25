import { useSelector } from 'react-redux'

export const useFirestore = () => {
  const { users } = useSelector((state) => state.users)
  const { posts, likedPosts, savedPosts, comments } = useSelector((state) => state.posts)
  const { friends, friendRequests, chats } = useSelector((state) => state.friends)
  const { notifications } = useSelector((state) => state.notifications)
  const { subscriptions, subscribers } = useSelector((state) => state.users)

  return {
    users,
    posts,
    likedPosts,
    savedPosts,
    comments,
    friends,
    friendRequests,
    chats,
    notifications,
    subscriptions,
    subscribers,
  }
}