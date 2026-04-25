import { Outlet, useLocation } from 'react-router-dom'
import { useSelector, useDispatch } from 'react-redux'
import Navbar from '../components/layout/Navbar'
import HomeSidebar from '../components/layout/HomeSidebar'
import SearchSidebar from '../components/layout/SearchSidebar'
import FindFriendSidebar from '../components/layout/FindFriendSidebar'
import ProfileSidebar from '../components/layout/ProfileSidebar'
import RightSidebar from '../components/layout/RightSidebar'
import { setSidebarOpen } from '../redux/slices/uiSlice'

const MainLayout = () => {
  const { sidebarOpen } = useSelector((state) => state.ui)
  const { user } = useSelector((state) => state.auth)
  const { users } = useSelector((state) => state.users)
  const { subscriptions, subscribers } = useSelector((state) => state.users)
  const { friends } = useSelector((state) => state.friends)
  const location = useLocation()
  const dispatch = useDispatch()

  // Close sidebar on route change (mobile)
  const pathname = location.pathname
  // Removed auto-open effect

  const getLeftSidebar = () => {
    if (pathname === '/') return <HomeSidebar />
    if (pathname === '/search') return <SearchSidebar />
    if (pathname === '/find-friend') return <FindFriendSidebar />
    if (pathname.startsWith('/profile')) return <ProfileSidebar />
    return null
  }

  const shouldShowRightSidebar = () => {
    if (pathname === '/') {
      const activeTab = localStorage.getItem('homeActiveTab') || 'all'
      return activeTab !== 'all'
    }
    return false
  }

  const getRightSidebarUsers = () => {
    const activeTab = localStorage.getItem('homeActiveTab') || 'all'
    const userSubscriptions = subscriptions[user?.uid] || []
    const userSubscribers = subscribers[user?.uid] || []
    const userFriends = friends[user?.uid] || []

    switch (activeTab) {
      case 'subscribers':
        return users.filter(u => userSubscribers.includes(u.uid || u.id))
      case 'subscriptions':
        return users.filter(u => userSubscriptions.includes(u.uid || u.id))
      case 'friends':
        return users.filter(u => userFriends.includes(u.uid || u.id))
      default:
        return []
    }
  }

  const getRightSidebarTitle = () => {
    const activeTab = localStorage.getItem('homeActiveTab') || 'all'
    switch (activeTab) {
      case 'subscribers': return 'Your Subscribers'
      case 'subscriptions': return 'Your Subscriptions'
      case 'friends': return 'Your Friends'
      default: return ''
    }
  }

  const getRightSidebarType = () => {
    const activeTab = localStorage.getItem('homeActiveTab') || 'all'
    return activeTab === 'all' ? '' : activeTab
  }

  const closeSidebar = () => {
    if (sidebarOpen) {
      dispatch(setSidebarOpen(false))
    }
  }

  return (
    <div className="app-container min-h-screen bg-gray-50 dark:bg-gray-900">
      <Navbar />
      
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div 
          className="lg:hidden fixed inset-0 z-40 bg-black bg-opacity-50"
          onClick={closeSidebar}
        />
      )}

      <div className="flex pt-14 md:pt-16">
        {/* Left Sidebar - Only visible when toggled on mobile, always on desktop */}
        <div className={`
          fixed top-14 md:top-16 left-0 z-40
          w-72 h-[calc(100vh-3.5rem)] md:h-[calc(100vh-4rem)]
          transform transition-transform duration-300 ease-in-out
          lg:translate-x-0 lg:w-64 xl:w-72
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
          overflow-y-auto border-r border-gray-200 dark:border-gray-700 
          bg-white dark:bg-gray-800
        `}>
          {getLeftSidebar()}
        </div>

        {/* Main Content */}
        <div 
          className={`
            flex-1 transition-all duration-300
            lg:ml-64 xl:ml-72
            ${shouldShowRightSidebar() ? 'xl:mr-80' : ''}
            pb-20 md:pb-0
          `}
          onClick={closeSidebar}
        >
          <div className="max-w-2xl mx-auto px-4 py-4 md:py-6">
            <Outlet />
          </div>
        </div>

        {/* Right Sidebar */}
        {shouldShowRightSidebar() && (
          <div className="hidden xl:block w-80 fixed right-0 top-16 bottom-0 overflow-y-auto border-l border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-4">
            <RightSidebar
              title={getRightSidebarTitle()}
              users={getRightSidebarUsers()}
              type={getRightSidebarType()}
            />
          </div>
        )}
      </div>
    </div>
  )
}

export default MainLayout