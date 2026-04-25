import { useSelector } from 'react-redux'
import PostCard from '../post/PostCard'

const SavedPosts = ({ userId }) => {
  const { posts, savedPosts } = useSelector((state) => state.posts)
  
  const userSavedPostIds = Object.keys(savedPosts).filter(
    postId => savedPosts[postId]?.includes(userId)
  )
  
  const savedPostsList = posts.filter(post => userSavedPostIds.includes(post.id))

  if (savedPostsList.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="text-6xl mb-4">🔖</div>
        <h3 className="text-xl font-semibold text-gray-600 dark:text-gray-400">No saved posts</h3>
        <p className="text-gray-500 dark:text-gray-500 mt-2">Posts you save will appear here</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {savedPostsList.map(post => (
        <PostCard key={post.id} post={post} />
      ))}
    </div>
  )
}

export default SavedPosts