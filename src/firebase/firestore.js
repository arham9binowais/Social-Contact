import { 
  collection, 
  doc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  getDoc, 
  getDocs,
  query, 
  where, 
  orderBy, 
  onSnapshot, 
  arrayUnion, 
  arrayRemove,
  setDoc, 
  serverTimestamp, 
  limit, 
  startAfter,
  writeBatch
} from 'firebase/firestore'
import { db } from './config'

// ==================== COLLECTION REFERENCES ====================
const usersCollection = collection(db, 'users')
const postsCollection = collection(db, 'posts')
const commentsCollection = collection(db, 'comments')
const likesCollection = collection(db, 'likes')
const savesCollection = collection(db, 'saves')
const friendsCollection = collection(db, 'friends')
const friendRequestsCollection = collection(db, 'friendRequests')
const notificationsCollection = collection(db, 'notifications')
const chatsCollection = collection(db, 'chats')
const subscriptionsCollection = collection(db, 'subscriptions')

export { 
  usersCollection, postsCollection, commentsCollection, likesCollection,
  savesCollection, friendsCollection, friendRequestsCollection,
  notificationsCollection, chatsCollection, subscriptionsCollection
}

// ==================== USER OPERATIONS ====================
export const createUserProfile = async (userId, userData) => {
  try {
    const userRef = doc(db, 'users', userId)
    await setDoc(userRef, {
      uid: userId,
      email: userData.email || '',
      displayName: userData.displayName || 'User',
      photoURL: userData.photoURL || '',
      bio: userData.bio || '',
      friends: [],
      subscriptions: [],
      subscribers: [],
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    }, { merge: true })
    console.log('User profile created/updated:', userId)
  } catch (error) {
    console.error('Error creating user profile:', error)
  }
}

export const getUserProfile = async (userId) => {
  try {
    const userRef = doc(db, 'users', userId)
    const userSnap = await getDoc(userRef)
    return userSnap.exists() ? { id: userSnap.id, ...userSnap.data() } : null
  } catch (error) {
    console.error('Error getting user profile:', error)
    return null
  }
}

export const updateUserProfile = async (userId, updates) => {
  try {
    const userRef = doc(db, 'users', userId)
    await updateDoc(userRef, { ...updates, updatedAt: serverTimestamp() })
  } catch (error) {
    console.error('Error updating user profile:', error)
    throw error
  }
}

export const getAllUsers = async () => {
  try {
    const querySnapshot = await getDocs(usersCollection)
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
  } catch (error) {
    console.error('Error getting all users:', error)
    return []
  }
}

export const subscribeToUsers = (callback) => {
  try {
    const q = query(usersCollection, orderBy('createdAt', 'desc'))
    return onSnapshot(q, (snapshot) => {
      const users = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
      callback(users)
    }, (error) => {
      console.error('Users subscription error:', error)
      callback([])
    })
  } catch (error) {
    console.error('Error subscribing to users:', error)
    callback([])
    return () => {}
  }
}

// ==================== POST OPERATIONS ====================
export const createPost = async (postData) => {
  try {
    const newPost = {
      userId: postData.userId || '',
      userName: postData.userName || 'User',
      userPhoto: postData.userPhoto || '',
      mediaUrl: postData.mediaUrl || '',
      mediaType: postData.mediaType || 'image',
      posterUrl: postData.posterUrl || '',
      description: postData.description || '',
      likes: [],
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    }
    const docRef = await addDoc(postsCollection, newPost)
    console.log('Post created:', docRef.id)
    return { id: docRef.id, ...newPost }
  } catch (error) {
    console.error('Error creating post:', error)
    throw error
  }
}

export const updatePost = async (postId, updates) => {
  try {
    const postRef = doc(db, 'posts', postId)
    await updateDoc(postRef, { ...updates, updatedAt: serverTimestamp() })
  } catch (error) {
    console.error('Error updating post:', error)
    throw error
  }
}

export const deletePost = async (postId) => {
  try {
    const postRef = doc(db, 'posts', postId)
    await deleteDoc(postRef)
    
    const batch = writeBatch(db)
    
    // Delete associated likes
    const likesQuery = query(likesCollection, where('postId', '==', postId))
    const likesSnapshot = await getDocs(likesQuery)
    likesSnapshot.docs.forEach((d) => batch.delete(d.ref))
    
    // Delete associated comments
    const commentsQuery = query(commentsCollection, where('postId', '==', postId))
    const commentsSnapshot = await getDocs(commentsQuery)
    commentsSnapshot.docs.forEach((d) => batch.delete(d.ref))
    
    // Delete associated saves
    const savesQuery = query(savesCollection, where('postId', '==', postId))
    const savesSnapshot = await getDocs(savesQuery)
    savesSnapshot.docs.forEach((d) => batch.delete(d.ref))
    
    await batch.commit()
    console.log('Post deleted:', postId)
  } catch (error) {
    console.error('Error deleting post:', error)
    throw error
  }
}

export const getPost = async (postId) => {
  try {
    const postRef = doc(db, 'posts', postId)
    const postSnap = await getDoc(postRef)
    return postSnap.exists() ? { id: postSnap.id, ...postSnap.data() } : null
  } catch (error) {
    console.error('Error getting post:', error)
    return null
  }
}

export const subscribeToPosts = (callback) => {
  try {
    const q = query(postsCollection, orderBy('createdAt', 'desc'))
    return onSnapshot(q, (snapshot) => {
      const posts = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
      callback(posts)
    }, (error) => {
      console.error('Posts subscription error:', error)
      callback([])
    })
  } catch (error) {
    console.error('Error subscribing to posts:', error)
    callback([])
    return () => {}
  }
}

// ==================== LIKE OPERATIONS ====================
export const toggleLike = async (postId, userId) => {
  try {
    const likeId = `${postId}_${userId}`
    const likeRef = doc(db, 'likes', likeId)
    const likeDoc = await getDoc(likeRef)
    const postRef = doc(db, 'posts', postId)
    
    if (likeDoc.exists()) {
      await deleteDoc(likeRef)
      await updateDoc(postRef, { likes: arrayRemove(userId) })
      return false
    } else {
      await setDoc(likeRef, { postId, userId, createdAt: serverTimestamp() })
      await updateDoc(postRef, { likes: arrayUnion(userId) })
      
      const postData = await getPost(postId)
      if (postData && postData.userId !== userId) {
        const userDoc = await getDoc(doc(db, 'users', userId))
        const userData = userDoc.data()
        if (userData) {
          await createNotification({
            userId: postData.userId,
            type: 'post_liked',
            message: `${userData.displayName || 'Someone'} liked your post`,
            from: userId,
            postId: postId,
          })
        }
      }
      return true
    }
  } catch (error) {
    console.error('Error toggling like:', error)
    throw error
  }
}

export const subscribeToLikes = (callback) => {
  try {
    return onSnapshot(likesCollection, (snapshot) => {
      const likes = {}
      snapshot.docs.forEach(d => {
        const data = d.data()
        if (!likes[data.postId]) likes[data.postId] = []
        likes[data.postId].push(data.userId)
      })
      callback(likes)
    }, (error) => {
      console.error('Likes subscription error:', error)
      callback({})
    })
  } catch (error) {
    console.error('Error subscribing to likes:', error)
    callback({})
    return () => {}
  }
}

// ==================== SAVE OPERATIONS ====================
export const toggleSave = async (postId, userId) => {
  try {
    const saveId = `${postId}_${userId}`
    const saveRef = doc(db, 'saves', saveId)
    const saveDoc = await getDoc(saveRef)
    
    if (saveDoc.exists()) {
      await deleteDoc(saveRef)
      return false
    } else {
      await setDoc(saveRef, { postId, userId, createdAt: serverTimestamp() })
      return true
    }
  } catch (error) {
    console.error('Error toggling save:', error)
    throw error
  }
}

export const subscribeToSaves = (callback) => {
  try {
    return onSnapshot(savesCollection, (snapshot) => {
      const saves = {}
      snapshot.docs.forEach(d => {
        const data = d.data()
        if (!saves[data.postId]) saves[data.postId] = []
        saves[data.postId].push(data.userId)
      })
      callback(saves)
    }, (error) => {
      console.error('Saves subscription error:', error)
      callback({})
    })
  } catch (error) {
    console.error('Error subscribing to saves:', error)
    callback({})
    return () => {}
  }
}

// ==================== COMMENT OPERATIONS ====================
export const addComment = async (postId, commentData) => {
  try {
    console.log('Adding comment to post:', postId, commentData)
    const docRef = await addDoc(commentsCollection, {
      postId,
      userId: commentData.userId,
      userName: commentData.userName || 'User',
      text: commentData.text,
      createdAt: serverTimestamp(),
    })
    console.log('Comment added with ID:', docRef.id)
    
    // Notify post owner
    const postData = await getPost(postId)
    if (postData && postData.userId !== commentData.userId) {
      await createNotification({
        userId: postData.userId,
        type: 'post_commented',
        message: `${commentData.userName || 'Someone'} commented: "${commentData.text.substring(0, 50)}${commentData.text.length > 50 ? '...' : ''}"`,
        from: commentData.userId,
        postId: postId,
      })
    }
    
    return { id: docRef.id, postId, ...commentData }
  } catch (error) {
    console.error('Error adding comment:', error)
    throw error
  }
}

export const deleteComment = async (commentId) => {
  try {
    await deleteDoc(doc(db, 'comments', commentId))
    console.log('Comment deleted:', commentId)
  } catch (error) {
    console.error('Error deleting comment:', error)
    throw error
  }
}

export const subscribeToComments = (postId, callback) => {
  try {
    console.log('Subscribing to comments for post:', postId)
    const q = query(
      commentsCollection, 
      where('postId', '==', postId), 
      orderBy('createdAt', 'asc')
    )
    return onSnapshot(q, (snapshot) => {
      const comments = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }))
      console.log('Comments snapshot:', comments.length)
      callback(comments)
    }, (error) => {
      console.error('Comments subscription error:', error)
      // Fallback without orderBy
      const fallbackQ = query(commentsCollection, where('postId', '==', postId))
      return onSnapshot(fallbackQ, (snap) => {
        const comments = snap.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }))
        comments.sort((a, b) => (a.createdAt?.seconds || 0) - (b.createdAt?.seconds || 0))
        callback(comments)
      })
    })
  } catch (error) {
    console.error('Error subscribing to comments:', error)
    callback([])
    return () => {}
  }
}

// ==================== FRIEND OPERATIONS ====================
export const sendFriendRequest = async (fromUserId, toUserId, fromUserData) => {
  try {
    const existingQuery = query(
      friendRequestsCollection,
      where('from', '==', fromUserId),
      where('to', '==', toUserId),
      where('status', '==', 'pending')
    )
    const existingSnapshot = await getDocs(existingQuery)
    if (!existingSnapshot.empty) throw new Error('Friend request already sent')
    
    await addDoc(friendRequestsCollection, {
      from: fromUserId, to: toUserId, status: 'pending',
      fromName: fromUserData.displayName || 'User',
      fromPhoto: fromUserData.photoURL || '',
      createdAt: serverTimestamp(),
    })
    
    await createNotification({
      userId: toUserId, type: 'friend_request',
      message: `${fromUserData.displayName || 'Someone'} sent you a friend request`,
      from: fromUserId,
    })
    return true
  } catch (error) {
    console.error('Error sending friend request:', error)
    throw error
  }
}

export const acceptFriendRequest = async (requestId, fromUserId, toUserId) => {
  try {
    await updateDoc(doc(db, 'friendRequests', requestId), {
      status: 'accepted', updatedAt: serverTimestamp(),
    })
    const friendId = [fromUserId, toUserId].sort().join('_')
    await setDoc(doc(db, 'friends', friendId), {
      userId1: fromUserId, userId2: toUserId, createdAt: serverTimestamp(),
    })
    await updateDoc(doc(db, 'users', fromUserId), { friends: arrayUnion(toUserId) })
    await updateDoc(doc(db, 'users', toUserId), { friends: arrayUnion(fromUserId) })
    return true
  } catch (error) {
    console.error('Error accepting friend request:', error)
    throw error
  }
}

export const rejectFriendRequest = async (requestId) => {
  try {
    await updateDoc(doc(db, 'friendRequests', requestId), {
      status: 'rejected', updatedAt: serverTimestamp(),
    })
    return true
  } catch (error) {
    console.error('Error rejecting friend request:', error)
    throw error
  }
}

export const removeFriend = async (userId1, userId2) => {
  try {
    const friendId = [userId1, userId2].sort().join('_')
    await deleteDoc(doc(db, 'friends', friendId))
    await updateDoc(doc(db, 'users', userId1), { friends: arrayRemove(userId2) })
    await updateDoc(doc(db, 'users', userId2), { friends: arrayRemove(userId1) })
    return true
  } catch (error) {
    console.error('Error removing friend:', error)
    throw error
  }
}

export const subscribeToFriendRequests = (userId, callback) => {
  try {
    const q = query(friendRequestsCollection, where('to', '==', userId))
    return onSnapshot(q, (snapshot) => {
      callback(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })))
    }, (error) => {
      console.error('Friend requests subscription error:', error)
      callback([])
    })
  } catch (error) {
    console.error('Error:', error)
    callback([])
    return () => {}
  }
}

export const subscribeToFriends = (userId, callback) => {
  try {
    const userRef = doc(db, 'users', userId)
    return onSnapshot(userRef, (docSnap) => {
      callback(docSnap.exists() ? (docSnap.data().friends || []) : [])
    })
  } catch (error) {
    callback([])
    return () => {}
  }
}

// ==================== SUBSCRIPTION OPERATIONS ====================
export const toggleSubscription = async (userId, targetUserId) => {
  try {
    const subId = `${userId}_${targetUserId}`
    const subRef = doc(db, 'subscriptions', subId)
    const subDoc = await getDoc(subRef)
    const userRef = doc(db, 'users', userId)
    const targetRef = doc(db, 'users', targetUserId)
    
    if (subDoc.exists()) {
      await deleteDoc(subRef)
      await updateDoc(userRef, { subscriptions: arrayRemove(targetUserId) })
      await updateDoc(targetRef, { subscribers: arrayRemove(userId) })
      return false
    } else {
      await setDoc(subRef, { userId, targetUserId, createdAt: serverTimestamp() })
      await updateDoc(userRef, { subscriptions: arrayUnion(targetUserId) })
      await updateDoc(targetRef, { subscribers: arrayUnion(userId) })
      
      const userData = (await getDoc(userRef)).data()
      if (userData) {
        await createNotification({
          userId: targetUserId, type: 'new_follower',
          message: `${userData.displayName || 'Someone'} started following you`,
          from: userId,
        })
      }
      return true
    }
  } catch (error) {
    console.error('Error toggling subscription:', error)
    throw error
  }
}

export const subscribeToSubscriptions = (userId, callback) => {
  try {
    const userRef = doc(db, 'users', userId)
    return onSnapshot(userRef, (docSnap) => {
      callback(docSnap.exists() ? (docSnap.data().subscriptions || []) : [])
    })
  } catch (error) {
    callback([])
    return () => {}
  }
}

// ==================== NOTIFICATION OPERATIONS ====================
export const createNotification = async (notificationData) => {
  try {
    console.log('Creating notification:', notificationData.type)
    await addDoc(notificationsCollection, {
      userId: notificationData.userId,
      type: notificationData.type || 'general',
      message: notificationData.message || '',
      from: notificationData.from || '',
      postId: notificationData.postId || '',
      chatId: notificationData.chatId || '',
      read: false,
      createdAt: serverTimestamp(),
      timestamp: Date.now(),
    })
  } catch (error) {
    console.error('Error creating notification:', error)
  }
}

export const markNotificationRead = async (notificationId) => {
  try {
    await updateDoc(doc(db, 'notifications', notificationId), { read: true })
  } catch (error) {
    console.error('Error marking notification read:', error)
  }
}

export const markAllNotificationsRead = async (userId) => {
  try {
    const q = query(notificationsCollection, where('userId', '==', userId), where('read', '==', false))
    const snapshot = await getDocs(q)
    const batch = writeBatch(db)
    snapshot.docs.forEach(d => batch.update(d.ref, { read: true }))
    await batch.commit()
  } catch (error) {
    console.error('Error marking all read:', error)
  }
}

export const subscribeToNotifications = (userId, callback) => {
  try {
    console.log('Subscribing to notifications for:', userId)
    const q = query(
      notificationsCollection,
      where('userId', '==', userId),
      orderBy('createdAt', 'desc'),
      limit(50)
    )
    return onSnapshot(q, (snapshot) => {
      const notifs = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        timestamp: doc.data().timestamp || Date.now()
      }))
      notifs.sort((a, b) => b.timestamp - a.timestamp)
      callback(notifs)
    }, (error) => {
      console.error('Notifications subscription error:', error)
      // Fallback without orderBy
      const fallbackQ = query(notificationsCollection, where('userId', '==', userId))
      return onSnapshot(fallbackQ, (snap) => {
        const notifs = snap.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
          timestamp: doc.data().timestamp || Date.now()
        }))
        notifs.sort((a, b) => b.timestamp - a.timestamp)
        callback(notifs)
      })
    })
  } catch (error) {
    console.error('Error:', error)
    callback([])
    return () => {}
  }
}

// ==================== CHAT OPERATIONS ====================
export const sendChatMessage = async (chatId, messageData) => {
  try {
    console.log('Sending message to:', chatId)
    const chatRef = doc(db, 'chats', chatId)
    const chatDoc = await getDoc(chatRef)
    const participants = chatId.split('_')
    
    if (!chatDoc.exists()) {
      await setDoc(chatRef, {
        participants, lastMessage: messageData.text,
        lastMessageTime: serverTimestamp(), createdAt: serverTimestamp(),
      })
    } else {
      await updateDoc(chatRef, {
        lastMessage: messageData.text, lastMessageTime: serverTimestamp(),
      })
    }
    
    const messagesRef = collection(db, 'chats', chatId, 'messages')
    const docRef = await addDoc(messagesRef, {
      senderId: messageData.senderId,
      senderName: messageData.senderName || 'User',
      text: messageData.text,
      timestamp: messageData.timestamp || new Date().toISOString(),
      createdAt: serverTimestamp(),
    })
    
    // Always notify other participant
    const otherUserId = participants.find(id => id !== messageData.senderId)
    if (otherUserId) {
      console.log('Notifying other user:', otherUserId)
      await createNotification({
        userId: otherUserId, type: 'new_message',
        message: `💬 ${messageData.senderName || 'Someone'}: ${messageData.text.substring(0, 50)}${messageData.text.length > 50 ? '...' : ''}`,
        from: messageData.senderId, chatId: chatId,
      })
    }
    
    return { id: docRef.id }
  } catch (error) {
    console.error('Error sending message:', error)
    throw error
  }
}

export const subscribeToChat = (chatId, callback) => {
  try {
    const messagesRef = collection(db, 'chats', chatId, 'messages')
    const q = query(messagesRef, orderBy('createdAt', 'asc'))
    return onSnapshot(q, (snapshot) => {
      callback(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })))
    }, (error) => {
      console.error('Chat subscription error:', error)
      callback([])
    })
  } catch (error) {
    console.error('Error:', error)
    callback([])
    return () => {}
  }
}

// ==================== PRESENCE ====================
export const setUserOnline = async (userId) => {
  try {
    await setDoc(doc(db, 'status', userId), {
      state: 'online', lastChanged: serverTimestamp(),
    })
  } catch (error) {
    console.error('Error setting online:', error)
  }
}

export const setUserOffline = async (userId) => {
  try {
    await setDoc(doc(db, 'status', userId), {
      state: 'offline', lastChanged: serverTimestamp(),
    })
  } catch (error) {
    console.error('Error setting offline:', error)
  }
}

export const subscribeToUserStatus = (userId, callback) => {
  try {
    const statusRef = doc(db, 'status', userId)
    return onSnapshot(statusRef, (docSnap) => {
      callback(docSnap.exists() ? docSnap.data().state : 'offline')
    }, () => callback('offline'))
  } catch (error) {
    callback('offline')
    return () => {}
  }
}