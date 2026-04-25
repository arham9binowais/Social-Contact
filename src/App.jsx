import { Routes, Route, Navigate } from 'react-router-dom'
import { useSelector } from 'react-redux'
import MainLayout from './layouts/MainLayout'
import AuthLayout from './layouts/AuthLayout'
import Home from './pages/Home'
import Search from './pages/Search'
import FindFriend from './pages/FindFriend'
import Profile from './pages/Profile'
import Login from './pages/Login'
import Signup from './pages/Signup'
import NotFound from './pages/NotFound'
import ProtectedRoute from './components/common/ProtectedRoute'
import CreatePostModal from './components/modal/CreatePostModal'
import EditProfileModal from './components/modal/EditProfileModal'
import CommentsModal from './components/modal/CommentsModal'
import LikesModal from './components/modal/LikesModal'
import PostViewModal from './components/modal/PostViewModal'
import './App.css'

function App() {
  const { user } = useSelector((state) => state.auth)

  return (
    <>
      <Routes>
        {/* Auth Routes */}
        <Route element={<AuthLayout />}>
          <Route path="/login" element={!user ? <Login /> : <Navigate to="/" />} />
          <Route path="/signup" element={!user ? <Signup /> : <Navigate to="/" />} />
        </Route>

        {/* Protected Routes */}
        <Route element={<ProtectedRoute><MainLayout /></ProtectedRoute>}>
          <Route path="/" element={<Home />} />
          <Route path="/search" element={<Search />} />
          <Route path="/find-friend" element={<FindFriend />} />
          <Route path="/profile/:userId?" element={<Profile />} />
        </Route>

        {/* 404 Route */}
        <Route path="*" element={<NotFound />} />
      </Routes>

      {/* Global Modals - These render outside of routing */}
      <CreatePostModal />
      <EditProfileModal />
      <CommentsModal />
      <LikesModal />
      <PostViewModal />
    </>
  )
}

export default App