import { useSelector } from 'react-redux'
import PostCard from '../post/PostCard'

const LikedPosts = ({ userId }) => {
  const { posts, likedPosts } = useSelector((state) => state.posts)
  
  const userLikedPostIds = Object.keys(likedPosts).filter(
    postId => likedPosts[postId]?.includes(userId)
  )
  
  const likedPostsList = posts.filter(post => userLikedPostIds.includes(post.id))

  if (likedPostsList.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="text-6xl mb-4">❤️</div>
        <h3 className="text-xl font-semibold text-gray-600 dark:text-gray-400">No liked posts</h3>
        <p className="text-gray-500 dark:text-gray-500 mt-2">Posts you like will appear here</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {likedPostsList.map(post => (
        <PostCard key={post.id} post={post} />
      ))}
    </div>
  )
}

export default LikedPosts