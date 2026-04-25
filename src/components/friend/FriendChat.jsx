import { useState, useEffect, useRef } from 'react'
import { useSelector } from 'react-redux'
import { sendChatMessage, subscribeToChat, subscribeToUserStatus } from '../../firebase/firestore'
import { timeAgo } from '../../utils/helpers'
import toast from 'react-hot-toast'

const FriendChat = ({ friendId, onClose }) => {
  const [message, setMessage] = useState('')
  const [messages, setMessages] = useState([])
  const [sending, setSending] = useState(false)
  const [onlineStatus, setOnlineStatus] = useState('offline')
  const { user } = useSelector((state) => state.auth)
  const { users } = useSelector((state) => state.users)
  const messagesEndRef = useRef(null)
  const textareaRef = useRef(null)

  const friend = users.find(u => (u.uid === friendId) || (u.id === friendId))
  
  const getChatId = (uid1, uid2) => {
    return [uid1, uid2].sort().join('_')
  }
  
  const chatId = user?.uid && friendId ? getChatId(user.uid, friendId) : null

  useEffect(() => {
    if (!chatId) return
    const unsubscribe = subscribeToChat(chatId, (newMessages) => {
      setMessages(newMessages)
    })
    return () => { if (unsubscribe) unsubscribe() }
  }, [chatId])

  useEffect(() => {
    if (!friendId) return
    const unsubscribe = subscribeToUserStatus(friendId, (status) => {
      setOnlineStatus(status)
    })
    return () => { if (unsubscribe) unsubscribe() }
  }, [friendId])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
      textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 128) + 'px'
    }
  }, [message])

  const handleSend = async (e) => {
    e.preventDefault()
    if (!message.trim() || sending || !chatId) return

    const messageText = message.trim()
    setMessage('')
    setSending(true)

    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
    }

    try {
      await sendChatMessage(chatId, {
        senderId: user.uid,
        senderName: user.displayName || user.email,
        text: messageText,
        timestamp: new Date().toISOString(),
      })
    } catch (error) {
      console.error('Error sending message:', error)
      toast.error('Failed to send message')
      setMessage(messageText)
    } finally {
      setSending(false)
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend(e)
    }
  }

  if (!friend) {
    return (
      <div className="flex items-center justify-center h-full bg-white dark:bg-gray-800 rounded-xl">
        <div className="text-center">
          <span className="text-4xl block mb-2">👤</span>
          <p className="text-gray-500 dark:text-gray-400">User not found</p>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl flex flex-col h-full">
      {/* Chat Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700 flex-shrink-0 rounded-t-xl">
        <div className="flex items-center gap-3">
          <div className="relative">
            <img
              src={friend.photoURL || `https://ui-avatars.com/api/?name=${friend.displayName || 'User'}&size=64`}
              alt={friend.displayName}
              className="w-10 h-10 rounded-full object-cover"
            />
            <div className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white dark:border-gray-800 ${
              onlineStatus === 'online' ? 'bg-green-500' : 'bg-gray-400'
            }`} />
          </div>
          <div className="min-w-0">
            <h3 className="font-semibold text-gray-900 dark:text-white text-sm truncate">
              {friend.displayName || 'User'}
            </h3>
            <p className={`text-xs ${onlineStatus === 'online' ? 'text-green-500' : 'text-gray-400'}`}>
              {onlineStatus === 'online' ? 'Online' : 'Offline'}
            </p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors flex-shrink-0"
          title="Close chat"
        >
          <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50 dark:bg-gray-900">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center py-8">
            <span className="text-5xl mb-3">💬</span>
            <p className="text-gray-500 dark:text-gray-400 font-medium">No messages yet</p>
            <p className="text-gray-400 dark:text-gray-500 text-sm mt-1">
              Send a message to start the conversation!
            </p>
          </div>
        ) : (
          messages.map((msg, index) => {
            const isOwn = msg.senderId === user?.uid
            const showAvatar = index === 0 || messages[index - 1]?.senderId !== msg.senderId
            
            return (
              <div key={msg.id || index} className={`flex ${isOwn ? 'justify-end' : 'justify-start'} ${showAvatar ? 'mt-4' : 'mt-1'}`}>
                <div className={`flex items-end gap-2 max-w-[80%] ${isOwn ? 'flex-row-reverse' : 'flex-row'}`}>
                  {showAvatar && !isOwn && (
                    <img
                      src={friend.photoURL || `https://ui-avatars.com/api/?name=${friend.displayName || 'User'}&size=32`}
                      alt=""
                      className="w-8 h-8 rounded-full flex-shrink-0 object-cover"
                    />
                  )}
                  {showAvatar && isOwn && (
                    <img
                      src={user?.photoURL || `https://ui-avatars.com/api/?name=${user?.displayName || 'User'}&size=32`}
                      alt=""
                      className="w-8 h-8 rounded-full flex-shrink-0 object-cover"
                    />
                  )}
                  {!showAvatar && <div className="w-8 flex-shrink-0" />}
                  
                  <div className="min-w-0 overflow-hidden">
                    <div className={`px-4 py-2 rounded-2xl text-sm ${
                      isOwn
                        ? 'bg-primary-500 text-white rounded-br-md'
                        : 'bg-white dark:bg-gray-800 text-gray-900 dark:text-white rounded-bl-md shadow-sm'
                    }`}>
                      <p className="whitespace-pre-wrap break-all [word-break:break-word] overflow-wrap-anywhere">{msg.text}</p>
                    </div>
                    <p className={`text-[10px] text-gray-400 mt-0.5 ${isOwn ? 'text-right' : 'text-left'}`}>
                      {msg.timestamp ? timeAgo(msg.timestamp) : ''}
                    </p>
                  </div>
                </div>
              </div>
            )
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-4 border-t border-gray-200 dark:border-gray-700 flex-shrink-0 bg-white dark:bg-gray-800 rounded-b-xl">
        <form onSubmit={handleSend} className="flex items-end gap-2">
          <textarea
            ref={textareaRef}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type a message... (Enter to send, Shift+Enter for new line)"
            rows={1}
            className="input-field resize-none py-2.5 flex-1"
            style={{ minHeight: '42px', maxHeight: '128px' }}
            disabled={sending}
          />
          <button
            type="submit"
            disabled={!message.trim() || sending}
            className="p-2.5 bg-primary-500 text-white rounded-full hover:bg-primary-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex-shrink-0"
            title="Send message"
          >
            {sending ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
              </svg>
            )}
          </button>
        </form>
      </div>
    </div>
  )
}

export default FriendChat