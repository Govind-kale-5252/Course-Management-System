// src/components/user/UserSearch.jsx
import React, { useState } from 'react'
import { toast } from 'react-toastify'
import { useNavigate } from 'react-router-dom'
import { userService } from '../../services/userService'

function UserSearch() {
  const navigate = useNavigate()
  
  const [searchText, setSearchText] = useState('')
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(false)
  const [searchPerformed, setSearchPerformed] = useState(false)

  const handleSearch = async () => {
    if (searchText.length == 0) {
      toast.warn('please enter email or mobile number')
      return
    }

    setLoading(true)
    try {
      // Check if input is email or mobile
      const isEmail = searchText.includes('@')
      const isMobile = /^\d+$/.test(searchText.replace(/\D/g, ''))
      
      let result
      if (isEmail) {
        // Search by email
        result = await userService.searchUser(searchText, '')
      } else if (isMobile) {
        // Search by mobile
        result = await userService.searchUser('', searchText)
      } else {
        toast.warn('Please enter a valid email or mobile number')
        setLoading(false)
        return
      }
      
      setUser(result)
      setSearchPerformed(true)
      
      if (result) {
        toast.success('User found successfully!')
      } else {
        toast.error('User not found')
      }
    } catch (error) {
      console.log('Search Error:', error)
      setUser(null)
      toast.error('User not found')
    } finally {
      setLoading(false)
    }
  }

  const handleClear = () => {
    setSearchText('')
    setUser(null)
    setSearchPerformed(false)
  }

  const handleViewDetails = () => {
    if (user?.userId) {
      navigate(`/users/${user.userId}`)
    }
  }

  const handleEdit = () => {
    if (user?.userId) {
      navigate(`/users/edit/${user.userId}`)
    }
  }

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSearch()
    }
  }

  return (
    <div className='container'>
      <h2 className='page-header'>Search User</h2>
      
      <div className='form'>
        <div className='mb-3'>
          <label htmlFor=''>Enter Email or Mobile Number</label>
          <input
            onChange={(e) => setSearchText(e.target.value)}
            onKeyPress={handleKeyPress}
            type='text'
            className='form-control'
            placeholder='Enter email or mobile number'
            value={searchText}
            disabled={loading}
          />
          <small className='form-text text-muted'>
            Enter email (e.g., user@example.com) or mobile number (e.g., 9876543210)
          </small>
        </div>

        <div className='mb-3'>
          <button
            onClick={handleSearch}
            className='btn btn-primary me-2'
            disabled={loading || searchText.length == 0}
          >
            {loading ? 'Searching...' : 'Search'}
          </button>
          
          <button
            onClick={handleClear}
            className='btn btn-secondary'
            disabled={loading}
          >
            Clear
          </button>
        </div>
      </div>

      {/* Search Results */}
      {searchPerformed && (
        <div className='card mt-4'>
          <div className='card-header'>
            <h4>Search Results</h4>
          </div>
          
          <div className='card-body'>
            {user ? (
              <div>
                <div className='row'>
                  <div className='col-md-6'>
                    <h5>User Details</h5>
                    <table className='table table-bordered'>
                      <tbody>
                        <tr>
                          <th>Name</th>
                          <td>{user.name}</td>
                        </tr>
                        <tr>
                          <th>Email</th>
                          <td>{user.email}</td>
                        </tr>
                        <tr>
                          <th>Mobile</th>
                          <td>{user.mobile}</td>
                        </tr>
                        <tr>
                          <th>Role</th>
                          <td>{user.roleName}</td>
                        </tr>
                        <tr>
                          <th>Department</th>
                          <td>{user.deptName || 'N/A'}</td>
                        </tr>
                        <tr>
                          <th>Status</th>
                          <td>
                            <span className={`badge ${user.status ? 'bg-success' : 'bg-danger'}`}>
                              {user.status ? 'Active' : 'Inactive'}
                            </span>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                  
                  <div className='col-md-6'>
                    <h5>Additional Information</h5>
                    <table className='table table-bordered'>
                      <tbody>
                        <tr>
                          <th>Gender</th>
                          <td>{user.gender || 'N/A'}</td>
                        </tr>
                        <tr>
                          <th>Location</th>
                          <td>{user.location || 'N/A'}</td>
                        </tr>
                        <tr>
                          <th>Date of Birth</th>
                          <td>{user.dateOfBirth || 'N/A'}</td>
                        </tr>
                        <tr>
                          <th>User ID</th>
                          <td>{user.userId}</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
                
                <div className='mt-4'>
                  <button
                    onClick={handleEdit}
                    className='btn btn-warning me-2'
                  >
                    Edit User
                  </button>
                  
                  <button
                    onClick={handleViewDetails}
                    className='btn btn-info me-2'
                  >
                    View Details
                  </button>
                  
                  <button
                    onClick={() => navigate('/users')}
                    className='btn btn-secondary'
                  >
                    Back to User List
                  </button>
                </div>
              </div>
            ) : (
              <div className='text-center py-4'>
                <h5 className='text-muted'>No User Found</h5>
                <p className='text-muted'>
                  No user found with the provided email or mobile number.
                </p>
                <button
                  onClick={handleClear}
                  className='btn btn-outline-primary'
                >
                  Try Again
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default UserSearch