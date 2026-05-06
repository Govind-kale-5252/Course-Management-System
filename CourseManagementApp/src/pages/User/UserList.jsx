import React, { useState, useEffect } from 'react'
import { toast } from 'react-toastify'
import { useNavigate } from 'react-router-dom'
import { getUsersPaginated, deleteUser } from '../../services/userService'

function UserList() {
  const navigate = useNavigate()
  
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedUser, setSelectedUser] = useState(null)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [actionLoading, setActionLoading] = useState(false)
  
  // ✅ Server-side pagination state
  const [currentPage, setCurrentPage] = useState(0) // Backend uses 0-based index
  const [pageSize, setPageSize] = useState(5)
  const [totalPages, setTotalPages] = useState(0)
  const [totalElements, setTotalElements] = useState(0)
  const [sortConfig, setSortConfig] = useState({ key: 'name', direction: 'ASC' })

  // Load users with pagination
  const loadUsers = async (page = currentPage, size = pageSize, sortKey = sortConfig.key, sortDir = sortConfig.direction) => {
    setLoading(true)
    try {
      const result = await getUsersPaginated(page, size, sortKey, sortDir)
      
      setUsers(result.content || [])
      setTotalPages(result.totalPages || 0)
      setTotalElements(result.totalElements || 0)
      setCurrentPage(result.pageNumber || page)
      
      console.log(`📊 Loaded page ${result.pageNumber + 1} of ${result.totalPages} - ${result.content?.length || 0} users`)
    } catch (error) {
      console.error('Error loading users:', error)
      toast.error('Failed to load users')
      setUsers([])
      setTotalPages(0)
      setTotalElements(0)
    } finally {
      setLoading(false)
    }
  }

  // Load users on component mount and when sort/pageSize changes
  useEffect(() => {
    loadUsers(0, pageSize, sortConfig.key, sortConfig.direction)
  }, [pageSize, sortConfig.key, sortConfig.direction])

  // Handle delete user
  const handleDelete = async () => {
    if (!selectedUser) return
    
    setActionLoading(true)
    try {
      await deleteUser(selectedUser.userId)
      toast.success('✅ User deleted successfully!')
      setShowDeleteConfirm(false)
      setSelectedUser(null)
      
      // If current page becomes empty after delete, go to previous page
      if (users.length === 1 && currentPage > 0) {
        loadUsers(currentPage - 1, pageSize, sortConfig.key, sortConfig.direction)
      } else {
        loadUsers(currentPage, pageSize, sortConfig.key, sortConfig.direction)
      }
    } catch (error) {
      toast.error(error.message || 'Error deleting user')
    } finally {
      setActionLoading(false)
    }
  }

  // Handle sort
  const handleSort = (key) => {
    let direction = 'ASC'
    if (sortConfig.key === key && sortConfig.direction === 'ASC') {
      direction = 'DESC'
    }
    setSortConfig({ key, direction })
    // loadUsers will be triggered by useEffect
  }

  // Handle search
  const handleSearch = async () => {
    if (!searchTerm.trim()) {
      loadUsers(0, pageSize, sortConfig.key, sortConfig.direction)
      return
    }
    
    setLoading(true)
    try {
      // Import search function dynamically
      const { searchUsersPaginated } = await import('../../services/userService')
      const result = await searchUsersPaginated(searchTerm, 0, pageSize)
      
      setUsers(result.content || [])
      setTotalPages(result.totalPages || 0)
      setTotalElements(result.totalElements || 0)
      setCurrentPage(0)
    } catch (error) {
      console.error('Error searching users:', error)
      toast.error('Failed to search users')
    } finally {
      setLoading(false)
    }
  }

  // Clear search
  const clearSearch = () => {
    setSearchTerm('')
    loadUsers(0, pageSize, sortConfig.key, sortConfig.direction)
  }

  // Pagination handlers
  const goToPage = (page) => {
    if (page >= 0 && page < totalPages) {
      loadUsers(page, pageSize, sortConfig.key, sortConfig.direction)
    }
  }

  const nextPage = () => {
    if (currentPage < totalPages - 1) {
      loadUsers(currentPage + 1, pageSize, sortConfig.key, sortConfig.direction)
    }
  }

  const prevPage = () => {
    if (currentPage > 0) {
      loadUsers(currentPage - 1, pageSize, sortConfig.key, sortConfig.direction)
    }
  }

  const firstPage = () => {
    if (currentPage !== 0) {
      loadUsers(0, pageSize, sortConfig.key, sortConfig.direction)
    }
  }

  const lastPage = () => {
    if (currentPage !== totalPages - 1) {
      loadUsers(totalPages - 1, pageSize, sortConfig.key, sortConfig.direction)
    }
  }

  // Handle page size change
  const handlePageSizeChange = (e) => {
    const newSize = parseInt(e.target.value)
    setPageSize(newSize)
    // loadUsers will be triggered by useEffect
  }

  // Calculate page numbers to display
  const getPageNumbers = () => {
    const pageNumbers = []
    const maxPagesToShow = 5
    
    if (totalPages <= maxPagesToShow) {
      for (let i = 0; i < totalPages; i++) {
        pageNumbers.push(i)
      }
    } else {
      if (currentPage <= 2) {
        for (let i = 0; i <= 3; i++) {
          pageNumbers.push(i)
        }
        pageNumbers.push('...')
        pageNumbers.push(totalPages - 1)
      } else if (currentPage >= totalPages - 3) {
        pageNumbers.push(0)
        pageNumbers.push('...')
        for (let i = totalPages - 4; i < totalPages; i++) {
          pageNumbers.push(i)
        }
      } else {
        pageNumbers.push(0)
        pageNumbers.push('...')
        for (let i = currentPage - 1; i <= currentPage + 1; i++) {
          pageNumbers.push(i)
        }
        pageNumbers.push('...')
        pageNumbers.push(totalPages - 1)
      }
    }
    
    return pageNumbers
  }

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A'
    try {
      const date = new Date(dateString)
      if (isNaN(date.getTime())) return 'N/A'
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      })
    } catch (error) {
      return 'N/A'
    }
  }

  const formatMobile = (mobile) => {
    if (!mobile) return 'N/A'
    return mobile
  }

  const getSortIcon = (key) => {
    if (sortConfig.key !== key) return 'bi-filter'
    return sortConfig.direction === 'ASC' ? 'bi-sort-up' : 'bi-sort-down'
  }

  if (loading && users.length === 0) {
    return (
      <div className="container mt-4">
        <div className="text-center">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-2">Loading users...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="container mt-4">
      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && selectedUser && (
        <div className="modal fade show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header bg-danger text-white">
                <h5 className="modal-title">
                  <i className="bi bi-exclamation-triangle me-2"></i>
                  Confirm Delete
                </h5>
                <button 
                  type="button" 
                  className="btn-close btn-close-white" 
                  onClick={() => setShowDeleteConfirm(false)}
                  disabled={actionLoading}
                ></button>
              </div>
              <div className="modal-body">
                <div className="alert alert-warning">
                  <i className="bi bi-exclamation-triangle me-2"></i>
                  You are about to delete a user permanently.
                </div>
                <p>Are you sure you want to delete user <strong>"{selectedUser.name}"</strong>?</p>
                <div className="card bg-light">
                  <div className="card-body">
                    <p className="mb-1"><strong>Email:</strong> {selectedUser.email}</p>
                    <p className="mb-1"><strong>Mobile:</strong> {formatMobile(selectedUser.mobile)}</p>
                    <p className="mb-0"><strong>Role:</strong> {selectedUser.roleName}</p>
                  </div>
                </div>
                <p className="text-danger mt-3">
                  <i className="bi bi-exclamation-circle me-1"></i>
                  This action cannot be undone.
                </p>
              </div>
              <div className="modal-footer">
                <button 
                  type="button" 
                  className="btn btn-secondary" 
                  onClick={() => setShowDeleteConfirm(false)}
                  disabled={actionLoading}
                >
                  Cancel
                </button>
                <button 
                  type="button" 
                  className="btn btn-danger" 
                  onClick={handleDelete}
                  disabled={actionLoading}
                >
                  {actionLoading ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                      Deleting...
                    </>
                  ) : (
                    <>
                      <i className="bi bi-trash me-2"></i>
                      Delete User
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="card shadow">
        <div className="card-header bg-primary text-white d-flex justify-content-between align-items-center">
          <div>
            <h4 className="mb-0">
              <i className="bi bi-people me-2"></i>
              Users Management
            </h4>
            <small>Total: {totalElements} users</small>
          </div>
          <div className="d-flex gap-2">
            <button 
              className="btn btn-light btn-sm"
              onClick={() => navigate('/add-user')}
            >
              <i className="bi bi-person-plus me-1"></i>
              Add User
            </button>
            <button 
              className="btn btn-light btn-sm"
              onClick={() => navigate('/user-management')}
            >
              <i className="bi bi-gear me-1"></i>
              Management
            </button>
          </div>
        </div>
        
        <div className="card-body">
          {/* Search Bar */}
          <div className="mb-4">
            <div className="row g-2">
              <div className="col-md-8">
                <div className="input-group">
                  <span className="input-group-text">
                    <i className="bi bi-search"></i>
                  </span>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Search by name, email, or mobile..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                    disabled={loading}
                  />
                  {searchTerm && (
                    <button 
                      className="btn btn-outline-secondary"
                      onClick={clearSearch}
                      disabled={loading}
                    >
                      <i className="bi bi-x"></i>
                    </button>
                  )}
                </div>
              </div>
              <div className="col-md-2">
                <button 
                  className="btn btn-primary w-100"
                  onClick={handleSearch}
                  disabled={loading}
                >
                  <i className="bi bi-search me-1"></i>
                  Search
                </button>
              </div>
              <div className="col-md-2">
                <select 
                  className="form-select"
                  value={pageSize}
                  onChange={handlePageSizeChange}
                  disabled={loading}
                >
                  <option value="5">5 per page</option>
                  <option value="10">10 per page</option>
                  <option value="20">20 per page</option>
                  <option value="50">50 per page</option>
                  <option value="100">100 per page</option>
                  <option value="200">200 per page</option>
                  <option value="500">500 per page</option>
                  <option value="1000">1000 per page</option>
                </select>
                <button className="btn btn-sm btn-outline-primary" onClick={() => loadRoles(0, pageSize, sortConfig.key, sortConfig.direction)} disabled={loading} title="Refresh">
                <i className="bi bi-arrow-clockwise"></i>Refresh</button>
              </div>
            </div>
          </div>

          {/* Users Table */}
          <div className="table-responsive">
            <table className="table table-hover table-striped">
              <thead className="table-light">
                <tr>
                  <th style={{ width: '50px' }}>#</th>
                  <th 
                    style={{ cursor: 'pointer', width: '250px' }}
                    onClick={() => handleSort('name')}
                  >
                    Name <i className={`bi ${getSortIcon('name')} ms-1`}></i>
                  </th>
                  <th 
                    style={{ cursor: 'pointer', width: '250px' }}
                    onClick={() => handleSort('email')}
                  >
                    Email <i className={`bi ${getSortIcon('email')} ms-1`}></i>
                  </th>
                  <th style={{ width: '150px' }}>Mobile</th>
                  <th style={{ width: '200px' }}>Created</th>
                  <th style={{ width: '200px' }} className="text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="text-center py-5">
                      <div className="text-muted">
                        <i className="bi bi-people fs-1 mb-3 d-block"></i>
                        {searchTerm ? 'No users found matching your search' : 'No users available'}
                      </div>
                      {searchTerm && (
                        <button 
                          className="btn btn-outline-primary mt-2"
                          onClick={clearSearch}
                        >
                          <i className="bi bi-eraser me-1"></i>
                          Clear Search
                        </button>
                      )}
                    </td>
                  </tr>
                ) : (
                  users.map((user, index) => (
                    <tr key={user.userId} className="align-middle">
                      <td className="text-muted">
                        {currentPage * pageSize + index + 1}
                      </td>
                      <td>
                        <div className="d-flex align-items-center">
                          <div className="user-avatar bg-primary bg-opacity-10 text-primary rounded-circle d-flex align-items-center justify-content-center me-3" 
                               style={{width: '40px', height: '40px', fontSize: '16px'}}>
                            {user.name?.charAt(0).toUpperCase() || '?'}
                          </div>
                          <div>
                            <strong className="d-block">{user.name || 'N/A'}</strong>
                            <small className="text-muted">
                              <i className="bi bi-person-badge me-1"></i>
                              {user.roleName || 'No Role'}
                            </small>
                          </div>
                        </div>
                      </td>
                      <td>
                        <div className="d-flex flex-column">
                          <span>
                            <i className="bi bi-envelope text-muted me-2"></i>
                            {user.email || 'N/A'}
                          </span>
                          <small className="text-muted">
                            <i className="bi bi-geo-alt me-1"></i>
                            {user.location || 'Location not set'}
                          </small>
                        </div>
                      </td>
                      <td>
                        <div>
                          <i className="bi bi-phone text-muted me-2"></i>
                          {formatMobile(user.mobile)}
                        </div>
                      </td>
                      <td>
                        <small>{formatDate(user.createdAt)}</small>
                      </td>
                      <td>
                        <div className="d-flex justify-content-center gap-2">
                          <button 
                            className="btn btn-sm btn-info d-flex align-items-center"
                            onClick={() => navigate(`/user-details/${user.userId}`)}
                            title="View Details"
                          >
                            <i className="bi bi-eye me-1"></i>
                            <span className="d-none d-md-inline">View</span>
                          </button>
                          
                          <button 
                            className="btn btn-sm btn-warning d-flex align-items-center"
                            onClick={() => navigate(`/edit-user/${user.userId}`)}
                            title="Edit User"
                          >
                            <i className="bi bi-pencil me-1"></i>
                            <span className="d-none d-md-inline">Edit</span>
                          </button>
                          
                          <button 
                            className="btn btn-sm btn-danger d-flex align-items-center"
                            onClick={() => {
                              setSelectedUser(user)
                              setShowDeleteConfirm(true)
                            }}
                            title="Delete User"
                          >
                            <i className="bi bi-trash me-1"></i>
                            <span className="d-none d-md-inline">Delete</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Server-side Pagination */}
          {totalPages > 0 && (
            <div className="d-flex flex-column flex-md-row justify-content-between align-items-center mt-4 pt-3 border-top">
              <div className="mb-2 mb-md-0">
                <p className="text-muted mb-0">
                  Showing <strong>{currentPage * pageSize + 1}</strong> to{' '}
                  <strong>{Math.min((currentPage + 1) * pageSize, totalElements)}</strong> of{' '}
                  <strong>{totalElements}</strong> users
                  {searchTerm && ' (filtered)'}
                </p>
              </div>
              
              <nav aria-label="Page navigation">
                <ul className="pagination pagination-sm mb-0"></ul>
                <button
                className='btn btn-secondary'
                onClick={() => navigate(-1)}
                disabled={loading}
              >
                Back
              </button>
              </nav>
            </div>
          )}
        </div>
        
        <div className="card-footer bg-light">
          <div className="d-flex justify-content-between align-items-center">
            <div className="d-flex align-items-center gap-3">
              
              {searchTerm && (
                <div className="text-muted">
                  <i className="bi bi-search me-1"></i>
                  Search: "{searchTerm}"
                </div>
              )}
            </div>
            
          </div>
        </div>
      </div>
    </div>
  )
}

export default UserList