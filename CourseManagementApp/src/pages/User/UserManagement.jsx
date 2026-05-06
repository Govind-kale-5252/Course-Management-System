import React, { useState, useEffect, useRef } from 'react'
import { toast } from 'react-toastify'
import { useNavigate } from 'react-router-dom'
import { 
  getUsersPaginated, 
  deleteUser,
  searchUsersPaginated,
  searchUser 
} from '../../services/userService'
import { getAllRoles } from '../../services/roleService'
import { getAllDepartments } from '../../services/departmentService'

function UserManagement() {
  const navigate = useNavigate()
  const tableContainerRef = useRef(null)
  
  const [users, setUsers] = useState([])
  const [roles, setRoles] = useState([])
  const [departments, setDepartments] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [searchType, setSearchType] = useState('name')
  const [filterRole, setFilterRole] = useState('')
  const [filterDepartment, setFilterDepartment] = useState('')
  const [filterStatus, setFilterStatus] = useState('')
  const [showAdvancedSearch, setShowAdvancedSearch] = useState(false)
  const [selectedUser, setSelectedUser] = useState(null)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [actionLoading, setActionLoading] = useState(false)
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(0)
  const [pageSize, setPageSize] = useState(10)
  const [totalPages, setTotalPages] = useState(0)
  const [totalElements, setTotalElements] = useState(0)
  const [sortConfig, setSortConfig] = useState({ key: 'name', direction: 'ASC' })

  // Load initial data
  useEffect(() => {
    loadRolesAndDepts()
    loadUsers(0, pageSize, sortConfig.key, sortConfig.direction)
  }, [])

  // Load roles and departments
  const loadRolesAndDepts = async () => {
    try {
      const [rolesData, deptsData] = await Promise.all([
        getAllRoles(),
        getAllDepartments()
      ])
      setRoles(rolesData || [])
      setDepartments(deptsData || [])
    } catch (error) {
      console.error('Error loading roles/departments:', error)
      toast.error('Failed to load roles and departments')
    }
  }

  // Load users with pagination
  const loadUsers = async (page = currentPage, size = pageSize, sortKey = sortConfig.key, sortDir = sortConfig.direction) => {
    setLoading(true)
    try {
      const result = await getUsersPaginated(page, size, sortKey, sortDir)
      
      setUsers(result.content || [])
      setTotalPages(result.totalPages || 0)
      setTotalElements(result.totalElements || 0)
      setCurrentPage(result.pageNumber || page)
      
      if (tableContainerRef.current) {
        tableContainerRef.current.scrollTop = 0
      }
      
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

  // Handle search with pagination
  const handleSearch = async () => {
    if (!searchQuery.trim() && !filterRole && !filterDepartment && !filterStatus) {
      loadUsers(0, pageSize, sortConfig.key, sortConfig.direction)
      return
    }

    setLoading(true)
    try {
      // Handle single user search by email or mobile
      if ((searchType === 'email' || searchType === 'mobile') && searchQuery) {
        const userData = await searchUser(
          searchType === 'email' ? searchQuery : '', 
          searchType === 'mobile' ? searchQuery : ''
        )
        
        // ✅ FIX: Handle single user object properly
        if (userData && userData.userId) {
          setUsers([userData]) // Convert to array with single user
          setTotalPages(1)
          setTotalElements(1)
          setCurrentPage(0)
        } else {
          setUsers([])
          setTotalPages(0)
          setTotalElements(0)
          toast.info('No user found with this ' + searchType)
        }
        setLoading(false)
        return
      } 
      
      // Handle name search or advanced filters
      else {
        // Use paginated search for name or filters
        let result
        if (searchQuery && searchType === 'name') {
          result = await searchUsersPaginated(searchQuery, 0, pageSize)
        } else {
          // Get all users and filter client-side for advanced filters
          const allUsersResult = await getUsersPaginated(0, 1000, 'name', 'ASC')
          let filteredContent = allUsersResult.content || []
          
          if (filterRole) {
            filteredContent = filteredContent.filter(u => u.roleId?.toString() === filterRole)
          }
          if (filterDepartment) {
            filteredContent = filteredContent.filter(u => u.deptId?.toString() === filterDepartment)
          }
          if (filterStatus) {
            filteredContent = filteredContent.filter(u => u.status === filterStatus)
          }
          
          setUsers(filteredContent)
          setTotalPages(Math.ceil(filteredContent.length / pageSize) || 1)
          setTotalElements(filteredContent.length)
          setCurrentPage(0)
          setLoading(false)
          return
        }
        
        if (result) {
          setUsers(result.content || [])
          setTotalPages(result.totalPages || 0)
          setTotalElements(result.totalElements || 0)
          setCurrentPage(0)
        }
      }
      
      if (users.length === 0) {
        toast.info('No users found matching your criteria')
      }
    } catch (error) {
      console.error('Search error:', error)
      toast.error('Search failed')
    } finally {
      setLoading(false)
    }
  }

  // Handle delete user
  const handleDelete = async () => {
    if (!selectedUser) return
    
    setActionLoading(true)
    try {
      await deleteUser(selectedUser.userId)
      toast.success('✅ User deleted successfully!')
      setShowDeleteConfirm(false)
      setSelectedUser(null)
      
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

  // Reset filters
  const handleReset = () => {
    setSearchQuery('')
    setSearchType('name')
    setFilterRole('')
    setFilterDepartment('')
    setFilterStatus('')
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
    loadUsers(0, newSize, sortConfig.key, sortConfig.direction)
  }

  // Handle sort
  const handleSort = (key) => {
    let direction = 'ASC'
    if (sortConfig.key === key && sortConfig.direction === 'ASC') {
      direction = 'DESC'
    }
    setSortConfig({ key, direction })
    loadUsers(0, pageSize, key, direction)
  }

  // Calculate page numbers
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
        day: 'numeric'
      })
    } catch {
      return 'N/A'
    }
  }

  const getSortIcon = (key) => {
    if (sortConfig.key !== key) return 'bi-filter'
    return sortConfig.direction === 'ASC' ? 'bi-sort-up' : 'bi-sort-down'
  }

  // Export users data
  const exportToCSV = () => {
    const headers = ['ID', 'Name', 'Email', 'Mobile', 'Role', 'Department', 'Status', 'Created']
    const csvData = users.map(user => [
      user.userId,
      user.name,
      user.email,
      user.mobile,
      user.roleName,
      user.deptName,
      user.status,
      formatDate(user.createdAt)
    ])
    
    const csvContent = [
      headers.join(','),
      ...csvData.map(row => row.join(','))
    ].join('\n')
    
    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `users_${new Date().toISOString().split('T')[0]}.csv`
    a.click()
    window.URL.revokeObjectURL(url)
    toast.success('Data exported successfully!')
  }

  if (loading && users.length === 0 && totalElements === 0) {
    return (
      <div className="container mt-4">
        <div className="text-center py-5">
          <div className="spinner-border text-primary" style={{ width: '3rem', height: '3rem' }} role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-3 text-muted">Loading users...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="container-fluid mt-4 px-4">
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
                <p>Are you sure you want to delete user <strong>"{selectedUser.name}"</strong>?</p>
                <div className="alert alert-warning">
                  <small>
                    <i className="bi bi-info-circle me-1"></i>
                    User ID: {selectedUser.userId} | Email: {selectedUser.email}
                  </small>
                </div>
                <p className="text-danger">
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
                      <span className="spinner-border spinner-border-sm me-2"></span>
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

      {/* Header */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2>User Management</h2>
          <p className="text-muted mb-0">Total Users: {totalElements}</p>
        </div>
        <div>
          <button className="btn btn-primary me-2" onClick={() => navigate('/dashboard')}>
            <i className="bi bi-list-ul me-2"></i>Dashboard
          </button>
          <button 
            className="btn btn-primary me-2"
            onClick={() => navigate('/user-list')}
          >
            <i className="bi bi-list me-2"></i>
            User List
          </button>
          <button 
            className="btn btn-primary me-2"
            onClick={() => navigate('/add-user')}
          >
            <i className="bi bi-person-plus me-2"></i>
            New User
          </button>
          <button 
            className="btn btn-outline-secondary"
            onClick={exportToCSV}
          >
            <i className="bi bi-download me-2"></i>
            Export CSV
          </button>
        </div>
      </div>

      {/* Search & Filter Section */}
      <div className="card mb-4 shadow">
        <div className="card-body">
          <div className="row mb-3">
            <div className="col-md-5">
              <div className="input-group">
                <span className="input-group-text bg-light">
                  <i className="bi bi-search"></i>
                </span>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Search users..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                />
                <select 
                  className="form-select" 
                  style={{ maxWidth: '130px' }}
                  value={searchType}
                  onChange={(e) => setSearchType(e.target.value)}
                >
                  <option value="name">Name</option>
                  <option value="email">Email</option>
                  <option value="mobile">Mobile</option>
                </select>
              </div>
            </div>
            
            <div className="col-md-7">
              <div className="d-flex justify-content-end gap-2">
                <button 
                  className="btn btn-primary"
                  onClick={handleSearch}
                  disabled={loading}
                >
                  <i className="bi bi-search me-2"></i>
                  Search
                </button>
                <button 
                  className="btn btn-outline-secondary"
                  onClick={handleReset}
                  disabled={loading}
                >
                  <i className="bi bi-arrow-clockwise me-2"></i>
                  Reset
                </button>
                <button 
                  className="btn btn-outline-info"
                  onClick={() => setShowAdvancedSearch(!showAdvancedSearch)}
                >
                  <i className="bi bi-filter me-2"></i>
                  {showAdvancedSearch ? 'Hide Filters' : 'Advanced Filters'}
                </button>
                <select 
                  className="form-select w-auto"
                  value={pageSize}
                  onChange={handlePageSizeChange}
                  disabled={loading}
                >
                  <option value="5">5/page</option>
                  <option value="10">10/page</option>
                  <option value="20">20/page</option>
                  <option value="50">50/page</option>
                </select>
              </div>
            </div>
          </div>

          {/* Advanced Filters */}
          {showAdvancedSearch && (
            <div className="row mt-3 pt-3 border-top">
              <div className="col-md-3 mb-3">
                <label className="form-label fw-bold">Filter by Role</label>
                <select 
                  className="form-select" 
                  value={filterRole}
                  onChange={(e) => setFilterRole(e.target.value)}
                  disabled={loading}
                >
                  <option value="">All Roles</option>
                  {roles.map(role => (
                    <option key={role.roleId} value={role.roleId}>
                      {role.roleName}
                    </option>
                  ))}
                </select>
              </div>
              
              <div className="col-md-3 mb-3">
                <label className="form-label fw-bold">Filter by Department</label>
                <select 
                  className="form-select" 
                  value={filterDepartment}
                  onChange={(e) => setFilterDepartment(e.target.value)}
                  disabled={loading}
                >
                  <option value="">All Departments</option>
                  {departments.map(dept => (
                    <option key={dept.deptId} value={dept.deptId}>
                      {dept.deptName}
                    </option>
                  ))}
                </select>
              </div>
              
              <div className="col-md-3 mb-3">
                <label className="form-label fw-bold">Filter by Status</label>
                <select 
                  className="form-select" 
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  disabled={loading}
                >
                  <option value="">All Status</option>
                  <option value="ACTIVE">Active</option>
                  <option value="INACTIVE">Inactive</option>
                </select>
              </div>
              
              <div className="col-md-3 d-flex align-items-end">
                <button 
                  className="btn btn-outline-primary w-100"
                  onClick={handleSearch}
                  disabled={loading}
                >
                  <i className="bi bi-funnel me-2"></i>
                  Apply Filters
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Users Table */}
      <div className="card shadow">
        <div className="card-header bg-light d-flex justify-content-between align-items-center">
          <h5 className="mb-0">
            <i className="bi bi-table me-2"></i>
            Users List
          </h5>
          <span className="badge bg-primary">Page {currentPage + 1} of {totalPages || 1}</span>
        </div>
        <div className="card-body p-0">
          <div 
            ref={tableContainerRef}
            className="table-responsive" 
            style={{ maxHeight: 'calc(100vh - 400px)', overflowY: 'auto' }}
          >
            <table className="table table-hover table-striped mb-0">
              <thead className="table-light" style={{ position: 'sticky', top: 0, zIndex: 10 }}>
                <tr>
                  <th style={{ width: '60px' }}>#</th>
                  <th onClick={() => handleSort('name')} style={{ cursor: 'pointer' }}>
                    Name <i className={`bi ${getSortIcon('name')} ms-1`}></i>
                  </th>
                  <th onClick={() => handleSort('email')} style={{ cursor: 'pointer' }}>
                    Email <i className={`bi ${getSortIcon('email')} ms-1`}></i>
                  </th>
                  <th>Mobile</th>
                  <th>Role</th>
                  <th>Department</th>
                  <th>Status</th>
                  <th>Created</th>
                  <th className="text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.length === 0 ? (
                  <tr>
                    <td colSpan="9" className="text-center py-5">
                      <div className="text-muted">
                        <i className="bi bi-people fs-1 mb-3 d-block"></i>
                        {searchQuery || filterRole || filterDepartment || filterStatus 
                          ? 'No users found matching your criteria' 
                          : 'No users available'}
                      </div>
                    </td>
                  </tr>
                ) : (
                  users.map((user, index) => (
                    <tr key={user.userId}>
                      <td>
                        <span className="badge bg-light text-dark">
                          {currentPage * pageSize + index + 1}
                        </span>
                      </td>
                      <td>
                        <div className="d-flex align-items-center">
                          <div className="rounded-circle bg-primary bg-opacity-10 d-flex align-items-center justify-content-center me-2" 
                               style={{width: '35px', height: '35px'}}>
                            <span className="fw-bold text-primary">
                              {user.name?.charAt(0).toUpperCase() || 'U'}
                            </span>
                          </div>
                          <div>
                            <div className="fw-bold">{user.name || 'N/A'}</div>
                            <small className="text-muted">{user.gender || 'N/A'}</small>
                          </div>
                        </div>
                      </td>
                      <td>
                        <div>{user.email || 'N/A'}</div>
                        <small className="text-muted">
                          DOB: {formatDate(user.dateOfBirth)}
                        </small>
                      </td>
                      <td>{user.mobile || 'N/A'}</td>
                      <td>
                        <span className="badge bg-info bg-opacity-10 text-info border border-info">
                          {user.roleName || 'N/A'}
                        </span>
                      </td>
                      <td>
                        <span className="badge bg-secondary bg-opacity-10 text-secondary border border-secondary">
                          {user.deptName || 'N/A'}
                        </span>
                      </td>
                      <td>
                        <span className={`badge ${
                          user.status === 'ACTIVE' ? 'bg-success' : 'bg-warning'
                        }`}>
                          {user.status || 'N/A'}
                        </span>
                      </td>
                      <td>
                        <small className="text-muted">
                          {formatDate(user.createdAt)}
                        </small>
                      </td>
                      <td>
                        <div className="d-flex justify-content-center gap-1">
                          <button 
                            className="btn btn-sm btn-outline-info"
                            onClick={() => navigate(`/user-details/${user.userId}`)}
                            title="View Details"
                          >
                            <i className="bi bi-eye"></i>
                          View</button>
                          <button 
                            className="btn btn-sm btn-outline-primary"
                            onClick={() => navigate(`/edit-user/${user.userId}`)}
                            title="Edit User"
                          >
                            <i className="bi bi-pencil"></i>
                          Edit</button>
                          <button 
                            className="btn btn-sm btn-outline-danger"
                            onClick={() => {
                              setSelectedUser(user)
                              setShowDeleteConfirm(true)
                            }}
                            title="Delete User"
                          >
                            <i className="bi bi-trash"></i>
                          Delete</button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
        
        {/* Pagination */}
        {totalPages > 0 && (
          <div className="card-footer bg-light">
            <div className="d-flex flex-column flex-md-row justify-content-between align-items-center">
              <div className="mb-2 mb-md-0">
                <p className="text-muted mb-0">
                  Showing <span className="fw-bold">{currentPage * pageSize + 1}</span> to{' '}
                  <span className="fw-bold">{Math.min((currentPage + 1) * pageSize, totalElements)}</span> of{' '}
                  <span className="fw-bold">{totalElements}</span> users
                </p>
              </div>
              
              <nav>
                <ul className="pagination pagination-sm mb-0">

                </ul>
              </nav>
              
              <button
                className='btn btn-sm btn-outline-secondary'
                onClick={() => navigate(-1)}
              >
                <i className="bi bi-arrow-left me-1"></i>
                Back
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default UserManagement