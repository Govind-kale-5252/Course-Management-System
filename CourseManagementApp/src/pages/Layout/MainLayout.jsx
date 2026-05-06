import React, { useState, useEffect } from 'react'
import { Outlet, useNavigate, useLocation } from 'react-router-dom'
import { toast } from 'react-toastify'
import Header from './Header'  // Changed from Navbar
import Sidebar from './Sidebar'

function MainLayout() {
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [user, setUser] = useState(null)
  const navigate = useNavigate()
  const location = useLocation()

  // Check authentication on component mount
  useEffect(() => {
    checkAuth()
  }, [])

  // Check if user is authenticated
  const checkAuth = () => {
    const storedUser = localStorage.getItem('user')
    const storedLogin = localStorage.getItem('isLoggedIn')
    
    if (storedUser && storedLogin === 'true') {
      setIsLoggedIn(true)
      setUser(JSON.parse(storedUser))
    } else {
      // Redirect to login if not authenticated
      if (location.pathname !== '/login' && location.pathname !== '/register') {
        navigate('/')
      }
    }
  }

  // Handle logout
  const handleLogout = () => {
    localStorage.removeItem('user')
    localStorage.removeItem('isLoggedIn')
    localStorage.removeItem('token')
    setIsLoggedIn(false)
    setUser(null)
    toast.success('Logged out successfully')
    navigate('/')
  }

  // If user is not logged in and trying to access protected routes, show login
  if (!isLoggedIn && location.pathname !== '/login' && location.pathname !== '/register') {
    return (
      <div className="min-vh-100 d-flex flex-column">
        <Header isLoggedIn={isLoggedIn} onLogout={handleLogout} user={user} />
        <main className="flex-grow-1 d-flex align-items-center justify-content-center">
          <div className="text-center">
            <h4>Please login to access this page</h4>
            <button 
              className="btn btn-primary mt-3"
              onClick={() => navigate('/')}
            >
              Go to Login
            </button>
          </div>
        </main>
      </div>
    )
  }

  // For login/register pages, don't show sidebar
  if (location.pathname === '/login' || location.pathname === '/register') {
    return (
      <div className="min-vh-100 d-flex flex-column">
        <Header isLoggedIn={isLoggedIn} onLogout={handleLogout} user={user} />
        <main className="flex-grow-1">
          <Outlet context={{ setIsLoggedIn, setUser }} />
        </main>
      </div>
    )
  }

  // For all other protected pages, show full layout with sidebar
  return (
    <div className="min-vh-100 d-flex flex-column">
      <Header isLoggedIn={isLoggedIn} onLogout={handleLogout} user={user} />
      
      <div className="d-flex flex-grow-1">
        {/* Sidebar - only show when logged in */}
        {isLoggedIn && <Sidebar user={user} />}
        
        {/* Main Content Area */}
        <main className={`flex-grow-1 p-4 ${isLoggedIn ? 'main-content' : ''}`}>
          <Outlet context={{ setIsLoggedIn, setUser }} />
        </main>
      </div>
    </div>
  )
}

export default MainLayout