import { useSelector } from 'react-redux'
import PostCard from '../post/PostCard'

const UserPosts = ({ userId }) => {
  const { posts } = useSelector((state) => state.posts)
  
  const userPosts = posts.filter(post => post.userId === userId)

  if (userPosts.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="text-6xl mb-4">📝</div>
        <h3 className="text-xl font-semibold text-gray-600 dark:text-gray-400">No posts yet</h3>
        <p className="text-gray-500 dark:text-gray-500 mt-2">Create your first post!</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {userPosts.map(post => (
        <PostCard key={post.id} post={post} />
      ))}
    </div>
  )
}

export default UserPosts