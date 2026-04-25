import { createContext, useContext, useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { onAuthStateChanged } from 'firebase/auth'
import { auth } from '../firebase/config'
import { setUser, setLoading } from '../redux/slices/authSlice'
import { 
  createUserProfile, setUserOnline, setUserOffline,
  subscribeToUsers,
  subscribeToPosts, subscribeToLikes, subscribeToSaves,
  subscribeToFriendRequests, subscribeToFriends,
  subscribeToNotifications
} from '../firebase/firestore'
import { setUsers } from '../redux/slices/userSlice'
import { setPosts, setLikedPosts, setSavedPosts } from '../redux/slices/postSlice'
import { setFriends, setFriendRequests } from '../redux/slices/friendSlice'
import { setNotifications } from '../redux/slices/notificationSlice'

const AuthContext = createContext()

export function AuthProvider({ children }) {
  const dispatch = useDispatch()
  const { user } = useSelector((state) => state.auth)

  // Handle authentication state
  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        const userData = {
          uid: firebaseUser.uid,
          email: firebaseUser.email,
          displayName: firebaseUser.displayName || firebaseUser.email.split('@')[0],
          photoURL: firebaseUser.photoURL || `https://ui-avatars.com/api/?name=${firebaseUser.email}&background=random`,
        }
        
        try {
          await createUserProfile(firebaseUser.uid, userData)
          await setUserOnline(firebaseUser.uid)
        } catch (error) {
          console.error('Error setting up user:', error)
        }
        
        dispatch(setUser(userData))
        localStorage.setItem('currentUser', JSON.stringify(userData))
        
        // Handle browser close
        const handleBeforeUnload = () => {
          setUserOffline(firebaseUser.uid)
        }
        window.addEventListener('beforeunload', handleBeforeUnload)
      } else {
        if (user) {
          try {
            await setUserOffline(user.uid)
          } catch (error) {
            console.error('Error setting offline:', error)
          }
        }
        dispatch(setUser(null))
        localStorage.removeItem('currentUser')
      }
      dispatch(setLoading(false))
    })

    return () => {
      unsubscribeAuth()
    }
  }, [dispatch])

  // Set up real-time listeners when user is authenticated
  useEffect(() => {
    if (!user || !user.uid) return

    console.log('Setting up real-time listeners for user:', user.uid)

    // Subscribe to users
    const unsubUsers = subscribeToUsers((users) => {
      dispatch(setUsers(users))
    })

    // Subscribe to posts
    const unsubPosts = subscribeToPosts((posts) => {
      dispatch(setPosts(posts))
    })

    // Subscribe to likes
    const unsubLikes = subscribeToLikes((likes) => {
      dispatch(setLikedPosts(likes))
    })

    // Subscribe to saves
    const unsubSaves = subscribeToSaves((saves) => {
      dispatch(setSavedPosts(saves))
    })

    // Subscribe to friends list
    const unsubFriends = subscribeToFriends(user.uid, (friends) => {
      dispatch(setFriends({ userId: user.uid, friends }))
    })

    // Subscribe to friend requests
    const unsubFriendRequests = subscribeToFriendRequests(user.uid, (requests) => {
      dispatch(setFriendRequests(requests))
    })

    // Subscribe to notifications - THIS IS THE KEY ONE
    const unsubNotifications = subscribeToNotifications(user.uid, (notifications) => {
      console.log('Notifications received:', notifications.length, notifications)
      dispatch(setNotifications(notifications))
    })

    return () => {
      console.log('Cleaning up listeners')
      unsubUsers()
      unsubPosts()
      unsubLikes()
      unsubSaves()
      unsubFriends()
      unsubFriendRequests()
      unsubNotifications()
    }
  }, [user, dispatch])

  return (
    <AuthContext.Provider value={{}}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuthContext = () => useContext(AuthContext)