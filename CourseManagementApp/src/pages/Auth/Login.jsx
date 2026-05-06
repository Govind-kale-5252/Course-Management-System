import React, { useState, useEffect } from 'react'
import { toast } from 'react-toastify'
import { useNavigate } from 'react-router-dom'
import { login } from '../../services/authService'
import './Login.css'  // Import CSS file

function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  // Check if already logged in
  useEffect(() => {
    const token = localStorage.getItem('token')
    const isLoggedIn = localStorage.getItem('isLoggedIn')
    
    if (token && isLoggedIn === 'true') {
      navigate('/dashboard')
    }
  }, [navigate])

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!email.trim()) {
      toast.warn('Email is required')
      return
    }
    
    if (!password.trim()) {
      toast.warn('Password is required')
      return
    }

    setLoading(true)
    
    try {
      const result = await login({ email, password })
      
      if (result?.token) {
        localStorage.setItem('token', result.token)
      }
      
      localStorage.setItem('user', JSON.stringify({
        userId: result.userId,
        name: result.name,
        email: result.email,
        roleName: result.roleName
      }))
      
      localStorage.setItem('isLoggedIn', 'true')
      
      toast.success('Login successful!')
      
      const role = result.roleName?.toLowerCase()
      
      setTimeout(() => {
        if (role === 'admin') navigate('/dashboard')
        else if (role === 'principal') navigate('/principal/dashboard')
        else if (role === 'teacher') navigate('/teacher/dashboard')
        else if (role === 'student') navigate('/student/dashboard')
        else navigate('/dashboard')
      }, 500)
      
    } catch (error) {
      const errorMsg = error.response?.data?.message || 'Invalid email or password'
      toast.error(errorMsg)
      setPassword('')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-container">
      <div className="login-card">
        <h2 className="login-heading">Login</h2>
        
        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <label className="input-label">Email</label>
            <input
              type="email"
              className="input-field"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={loading}
              autoFocus
            />
          </div>
          
          <div className="input-group">
            <label className="input-label">Password</label>
            <input
              type="password"
              className="input-field"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={loading}
            />
          </div>
          
          <button
            type="submit"
            className={`login-button ${loading ? 'disabled' : ''}`}
            disabled={loading}
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>
        
        <div className="register-section">
          <span>Don't have an account? </span>
          <button
            type="button"
            className="register-link"
            onClick={() => navigate('/register')}
            disabled={loading}
          >
            Register
          </button>
        </div>
      </div>
    </div>
  )
}

export default Login