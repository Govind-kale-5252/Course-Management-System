import React, { useState, useEffect } from 'react'
import { toast } from 'react-toastify'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { getUserById, getAllUsers } from '../../services/userService'

function UserDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  
  const [user, setUser] = useState(null)
  const [allUsers, setAllUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [userIndex, setUserIndex] = useState(-1)

  // Load user data on component mount
  useEffect(() => {
    loadUserData()
  }, [id])

  const loadUserData = async () => {
    try {
      setLoading(true)
      
      // Load all users to get navigation indices
      const allUsersData = await getAllUsers()
      setAllUsers(allUsersData)
      
      // Load current user details
      const userData = await getUserById(id)
      setUser(userData)
      
      // Find current user index in the array
      const index = allUsersData.findIndex(u => u.userId === parseInt(id))
      setUserIndex(index)
      
    } catch (error) {
      console.error('Error loading user:', error)
      toast.error('Failed to load user details')
      navigate('/users')
    } finally {
      setLoading(false)
    }
  }

  // Navigate to previous user
  const handlePrevious = () => {
    if (userIndex > 0) {
      const prevUser = allUsers[userIndex - 1]
      navigate(`/user-details/${prevUser.userId}`)
    }
  }

  // Navigate to next user
  const handleNext = () => {
    if (userIndex < allUsers.length - 1) {
      const nextUser = allUsers[userIndex + 1]
      navigate(`/user-details/${nextUser.userId}`)
    }
  }

  const handleEdit = () => {
    navigate(`/edit-user/${id}`)
  }

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A'
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  if (loading) {
    return (
      <div className="container mt-4">
        <div className="text-center">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-2">Loading user details...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="container mt-4">
        <div className="alert alert-danger">
          <h4>User Not Found</h4>
          <p>The requested user does not exist or has been deleted.</p>
          <button className="btn btn-primary" onClick={() => navigate('/users')}>
            Back to Users List
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="container mt-4">
      <div className="row">
        <div className="col-lg-8 mx-auto">
          {/* Header Card with Navigation Buttons */}
          <div className="card mb-4 shadow">
            <div className="card-header bg-primary text-white d-flex justify-content-between align-items-center">
              <div>
                <h3 className="mb-0">
                  <i className="bi bi-person-badge me-2"></i>
                  User Details
                </h3>
                <small className="opacity-75">User ID: {id} | Position: {userIndex + 1} of {allUsers.length}</small>
              </div>
              
              {/* Navigation Buttons */}
              <div className="d-flex gap-2">
                <button
                  className="btn btn-outline-light btn-sm"
                  onClick={handlePrevious}
                  disabled={userIndex <= 0}
                  title="Previous User"
                >
                  <i className="bi bi-chevron-left"></i>
                  <span className="ms-1 d-none d-sm-inline">Previous</span>
                </button>
                
                <button
                  className="btn btn-outline-light btn-sm"
                  onClick={handleNext}
                  disabled={userIndex >= allUsers.length - 1}
                  title="Next User"
                >
                  <span className="me-1 d-none d-sm-inline">Next</span>
                  <i className="bi bi-chevron-right"></i>
                </button>
                
                <span className={`badge ${user.status === 'ACTIVE' ? 'bg-success' : user.status === 'INACTIVE' ? 'bg-warning' : 'bg-danger'}`}>
                  {user.status}
                </span>
              </div>
            </div>
            
            <div className="card-body">
              {/* User Info Section */}
              <div className="row mb-4">
                <div className="col-md-4 text-center mb-3">
                  <div className="user-avatar bg-light p-4 rounded-circle d-inline-flex align-items-center justify-content-center">
                    <i className="bi bi-person-circle fs-1 text-primary"></i>
                  </div>
                  <h4 className="mt-3">{user.name}</h4>
                  <p className="text-muted">{user.roleName}</p>
                </div>
                
                <div className="col-md-8">
                  <div className="row">
                    <div className="col-md-6 mb-3">
                      <label className="form-label text-muted">Email Address</label>
                      <p className="form-control-static">
                        <i className="bi bi-envelope me-2 text-primary"></i>
                        {user.email}
                      </p>
                    </div>
                    
                    <div className="col-md-6 mb-3">
                      <label className="form-label text-muted">Mobile Number</label>
                      <p className="form-control-static">
                        <i className="bi bi-phone me-2 text-primary"></i>
                        {user.mobile}
                      </p>
                    </div>
                    
                    <div className="col-md-6 mb-3">
                      <label className="form-label text-muted">Date of Birth</label>
                      <p className="form-control-static">
                        <i className="bi bi-calendar me-2 text-primary"></i>
                        {formatDate(user.dateOfBirth)}
                      </p>
                    </div>
                    
                    <div className="col-md-6 mb-3">
                      <label className="form-label text-muted">Gender</label>
                      <p className="form-control-static">
                        <i className="bi bi-gender-ambiguous me-2 text-primary"></i>
                        {user.gender}
                      </p>
                    </div>
                    
                    <div className="col-md-12 mb-3">
                      <label className="form-label text-muted">Location</label>
                      <p className="form-control-static">
                        <i className="bi bi-geo-alt me-2 text-primary"></i>
                        {user.location}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Navigation Section */}
              <div className="row mb-4">
                <div className="col-12">
                  <div className="card bg-light">
                    <div className="card-body p-3">
                      <div className="d-flex justify-content-between align-items-center">
                        <div>
                          <span className="text-muted me-3">
                            <i className="bi bi-list-ol me-1"></i>
                            User {userIndex + 1} of {allUsers.length}
                          </span>
                          <span className="text-muted">
                            <i className="bi bi-sort-alpha-down me-1"></i>
                            Sorted by: Name
                          </span>
                        </div>
                        <div className="d-flex gap-2">
                          <button
                            className="btn btn-sm btn-outline-primary"
                            onClick={handlePrevious}
                            disabled={userIndex <= 0}
                          >
                            <i className="bi bi-chevron-double-left me-1"></i>
                            Previous
                          </button>
                          <button
                            className="btn btn-sm btn-outline-primary"
                            onClick={handleNext}
                            disabled={userIndex >= allUsers.length - 1}
                          >
                            Next
                            <i className="bi bi-chevron-double-right ms-1"></i>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Role and Department Section */}
              <div className="row mb-4">
                <div className="col-md-6">
                  <div className="card h-100">
                    <div className="card-header bg-light">
                      <h6 className="mb-0">
                        <i className="bi bi-person-badge me-2"></i>
                        Role Information
                      </h6>
                    </div>
                    <div className="card-body">
                      <p className="mb-1">
                        <strong>Role:</strong> {user.roleName}
                      </p>
                      <p className="mb-1">
                        <strong>Role ID:</strong> {user.roleId}
                      </p>
                      <Link to={`/roles`} className="btn btn-sm btn-outline-primary mt-2">
                        View All Roles
                      </Link>
                    </div>
                  </div>
                </div>
                
                <div className="col-md-6">
                  <div className="card h-100">
                    <div className="card-header bg-light">
                      <h6 className="mb-0">
                        <i className="bi bi-building me-2"></i>
                        Department Information
                      </h6>
                    </div>
                    <div className="card-body">
                      <p className="mb-1">
                        <strong>Department:</strong> {user.deptName || 'Not Assigned'}
                      </p>
                      <p className="mb-1">
                        <strong>Department ID:</strong> {user.deptId || 'N/A'}
                      </p>
                      {user.deptId && (
                        <Link to={`/departments`} className="btn btn-sm btn-outline-primary mt-2">
                          View Department
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* System Information */}
              <div className="card mb-4">
                <div className="card-header bg-light">
                  <h6 className="mb-0">
                    <i className="bi bi-info-circle me-2"></i>
                    System Information
                  </h6>
                </div>
                <div className="card-body">
                  <div className="row">
                    <div className="col-md-6">
                      <p className="mb-2">
                        <strong>Account Created:</strong><br/>
                        {formatDate(user.createdAt)}
                      </p>
                    </div>
                    <div className="col-md-6">
                      <p className="mb-2">
                        <strong>Last Updated:</strong><br/>
                        {user.updatedAt ? formatDate(user.updatedAt) : 'Never'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="d-flex justify-content-between">
                <div>
                  <button
                    className="btn btn-outline-secondary me-2"
                    onClick={() => navigate('/users')}
                  >
                    <i className="bi bi-arrow-left me-2"></i>
                    Back to List
                  </button>
                  <button className="btn btn-outline-primary me-2" onClick={handleEdit}>
                    <i className="bi bi-pencil-square me-2"></i>
                    Edit User
                  </button>
                </div>
                <div>
                  <button
                    className="btn btn-primary me-2"
                    onClick={() => window.print()}
                  >
                    <i className="bi bi-printer me-2"></i>
                    Print Details
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Additional Information */}
          <div className="card shadow">
            <div className="card-header bg-light">
              <h6 className="mb-0">
                <i className="bi bi-list-check me-2"></i>
                Quick Actions
              </h6>
            </div>
            <div className="card-body">
              <div className="row">
                <div className="col-md-12">
                  <div className="d-flex flex-wrap gap-2">
                    <button className="btn btn-sm btn-outline-primary">
                      <i className="bi bi-envelope me-2"></i>
                      Send Email
                    </button>
                    <button className="btn btn-sm btn-outline-success">
                      <i className="bi bi-chat-left-text me-2"></i>
                      Send Message
                    </button>
                    <button className="btn btn-sm btn-outline-info">
                      <i className="bi bi-file-earmark-text me-2"></i>
                      Generate Report
                    </button>
                    <button className="btn btn-sm btn-outline-warning">
                      <i className="bi bi-clock-history me-2"></i>
                      View Activity
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default UserDetails