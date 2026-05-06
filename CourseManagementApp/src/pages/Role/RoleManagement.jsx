import React, { useState, useEffect } from 'react'
import { toast } from 'react-toastify'
import { useNavigate } from 'react-router-dom'
import { 
  getRolesPaginated, 
  deleteRole 
} from '../../services/roleService'

function RoleManagement() {
  const navigate = useNavigate()
  
  const [roles, setRoles] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [filterDate, setFilterDate] = useState('')
  const [showAdvancedSearch, setShowAdvancedSearch] = useState(false)
  const [selectedRole, setSelectedRole] = useState(null)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [actionLoading, setActionLoading] = useState(false)
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(0)
  const [pageSize, setPageSize] = useState(10)
  const [totalPages, setTotalPages] = useState(0)
  const [totalElements, setTotalElements] = useState(0)
  const [sortConfig, setSortConfig] = useState({ key: 'roleName', direction: 'ASC' })

  // Load roles with pagination
  const loadRoles = async (page = currentPage, size = pageSize, sortKey = sortConfig.key, sortDir = sortConfig.direction) => {
    setLoading(true)
    try {
      const result = await getRolesPaginated(page, size, sortKey, sortDir)
      setRoles(result.content || [])
      setTotalPages(result.totalPages || 0)
      setTotalElements(result.totalElements || 0)
      setCurrentPage(result.pageNumber || page)
    } catch (error) {
      console.error('Error loading roles:', error)
      toast.error('Failed to load roles')
      setRoles([])
      setTotalPages(0)
      setTotalElements(0)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadRoles(0, pageSize, sortConfig.key, sortConfig.direction)
  }, [pageSize, sortConfig.key, sortConfig.direction])

  const handleSort = (key) => {
    let direction = 'ASC'
    if (sortConfig.key === key && sortConfig.direction === 'ASC') direction = 'DESC'
    setSortConfig({ key, direction })
  }

  const handleSearch = async () => {
    if (!searchQuery.trim() && !filterDate) {
      loadRoles(0, pageSize, sortConfig.key, sortConfig.direction)
      return
    }

    setLoading(true)
    try {
      const allRoles = await getRolesPaginated(0, 1000, 'roleName', 'ASC')
      let filtered = allRoles.content || []
      
      if (searchQuery.trim()) {
        const term = searchQuery.toLowerCase()
        filtered = filtered.filter(role => role.roleName?.toLowerCase().includes(term))
      }
      
      if (filterDate) {
        const filterDateObj = new Date(filterDate).toDateString()
        filtered = filtered.filter(role => 
          role.createdAt && new Date(role.createdAt).toDateString() === filterDateObj
        )
      }
      
      setRoles(filtered.slice(0, pageSize))
      setTotalPages(Math.ceil(filtered.length / pageSize))
      setTotalElements(filtered.length)
      setCurrentPage(0)
      
      if (filtered.length === 0) toast.info('No roles found matching your criteria')
    } catch (error) {
      console.error('Search error:', error)
      toast.error('Search failed')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async () => {
    if (!selectedRole) return
    setActionLoading(true)
    try {
      await deleteRole(selectedRole.roleId)
      toast.success('✅ Role deleted successfully!')
      setShowDeleteConfirm(false)
      setSelectedRole(null)
      if (roles.length === 1 && currentPage > 0) {
        loadRoles(currentPage - 1, pageSize, sortConfig.key, sortConfig.direction)
      } else {
        loadRoles(currentPage, pageSize, sortConfig.key, sortConfig.direction)
      }
    } catch (error) {
      toast.error(error.message || 'Error deleting role')
    } finally {
      setActionLoading(false)
    }
  }

  const handleReset = () => {
    setSearchQuery('')
    setFilterDate('')
    setShowAdvancedSearch(false)
    loadRoles(0, pageSize, sortConfig.key, sortConfig.direction)
  }

  const clearDateFilter = () => setFilterDate('')

  const goToPage = (page) => {
    if (page >= 0 && page < totalPages) loadRoles(page, pageSize, sortConfig.key, sortConfig.direction)
  }

  const nextPage = () => {
    if (currentPage < totalPages - 1) loadRoles(currentPage + 1, pageSize, sortConfig.key, sortConfig.direction)
  }

  const prevPage = () => {
    if (currentPage > 0) loadRoles(currentPage - 1, pageSize, sortConfig.key, sortConfig.direction)
  }

  const firstPage = () => {
    if (currentPage !== 0) loadRoles(0, pageSize, sortConfig.key, sortConfig.direction)
  }

  const lastPage = () => {
    if (currentPage !== totalPages - 1) loadRoles(totalPages - 1, pageSize, sortConfig.key, sortConfig.direction)
  }

  const handlePageSizeChange = (e) => {
    setPageSize(parseInt(e.target.value))
  }

  const getPageNumbers = () => {
    const pageNumbers = []
    const maxPagesToShow = 5
    if (totalPages <= maxPagesToShow) {
      for (let i = 0; i < totalPages; i++) pageNumbers.push(i)
    } else {
      if (currentPage <= 2) {
        for (let i = 0; i <= 3; i++) pageNumbers.push(i)
        pageNumbers.push('...')
        pageNumbers.push(totalPages - 1)
      } else if (currentPage >= totalPages - 3) {
        pageNumbers.push(0)
        pageNumbers.push('...')
        for (let i = totalPages - 4; i < totalPages; i++) pageNumbers.push(i)
      } else {
        pageNumbers.push(0)
        pageNumbers.push('...')
        for (let i = currentPage - 1; i <= currentPage + 1; i++) pageNumbers.push(i)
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
    } catch {
      return 'N/A'
    }
  }

  const getSortIcon = (key) => {
    if (sortConfig.key !== key) return 'bi-filter'
    return sortConfig.direction === 'ASC' ? 'bi-sort-up' : 'bi-sort-down'
  }

  const exportToCSV = async () => {
    try {
      const allRoles = await getRolesPaginated(0, 1000, 'roleName', 'ASC')
      const data = allRoles.content || []
      const headers = ['ID', 'Role Name', 'Created At']
      const csvData = data.map(role => [role.roleId, role.roleName, formatDate(role.createdAt)])
      const csvContent = [headers.join(','), ...csvData.map(row => row.join(','))].join('\n')
      const blob = new Blob([csvContent], { type: 'text/csv' })
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `roles_${new Date().toISOString().split('T')[0]}.csv`
      a.click()
      window.URL.revokeObjectURL(url)
      toast.success('Data exported successfully!')
    } catch (error) {
      toast.error('Failed to export data')
    }
  }

  if (loading && roles.length === 0 && totalElements === 0) {
    return (
      <div className="container mt-4">
        <div className="text-center">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-2">Loading roles...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="container-fluid mt-4">
      {showDeleteConfirm && selectedRole && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header bg-danger text-white">
                <h5 className="modal-title">
                  <i className="bi bi-exclamation-triangle me-2"></i>Confirm Delete
                </h5>
                <button type="button" className="btn-close btn-close-white" onClick={() => setShowDeleteConfirm(false)} disabled={actionLoading}></button>
              </div>
              <div className="modal-body">
                <p>Are you sure you want to delete role <strong>"{selectedRole.roleName}"</strong>?</p>
                <div className="alert alert-warning">
                  <small><i className="bi bi-info-circle me-1"></i>Role ID: {selectedRole.roleId}</small>
                </div>
                <p className="text-danger"><i className="bi bi-exclamation-circle me-1"></i>This action cannot be undone.</p>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowDeleteConfirm(false)} disabled={actionLoading}>Cancel</button>
                <button type="button" className="btn btn-danger" onClick={handleDelete} disabled={actionLoading}>
                  {actionLoading ? (
                    <><span className="spinner-border spinner-border-sm me-2"></span>Deleting...</>
                  ) : (
                    <><i className="bi bi-trash me-2"></i>Delete Role</>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2>Role Management</h2>
          <p className="text-muted mb-0">Total Roles: {totalElements}</p>
        </div>
        <div>
          <button className="btn btn-primary me-2" onClick={() => navigate('/dashboard')}>
            <i className="bi bi-list-ul me-2"></i>Dashboard
          </button>
          <button className="btn btn-primary me-2" onClick={() => navigate('/role-list')}>
            <i className="bi bi-list-ul me-2"></i>Role List
          </button>
          <button className="btn btn-primary me-2" onClick={() => navigate('/add-role')}>
            <i className="bi bi-plus-circle me-2"></i>New Role
          </button>
          <button className="btn btn-outline-secondary" onClick={exportToCSV}>
            <i className="bi bi-download me-2"></i>Export CSV
          </button>
        </div>
      </div>

      <div className="card mb-4 shadow">
        <div className="card-body">
          <div className="row mb-3">
            <div className="col-md-6">
              <div className="input-group">
                <span className="input-group-text"><i className="bi bi-search"></i></span>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Search roles..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                />
                <button className="btn btn-primary" onClick={handleSearch} disabled={loading}>
                  <i className="bi bi-search me-2"></i>Search
                </button>
              </div>
            </div>
            <div className="col-md-6">
              <div className="d-flex justify-content-end gap-2">
                <button className="btn btn-outline-secondary" onClick={handleReset} disabled={loading}>
                  <i className="bi bi-arrow-clockwise me-2"></i>Reset
                </button>
                <button className="btn btn-outline-info" onClick={() => setShowAdvancedSearch(!showAdvancedSearch)}>
                  <i className="bi bi-filter me-2"></i>{showAdvancedSearch ? 'Hide Filters' : 'Advanced Filters'}
                </button>
                <select 
                  className="form-select w-auto" 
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
              </div>
            </div>
          </div>

          {showAdvancedSearch && (
            <div className="row mt-3">
              <div className="col-md-4">
                <label className="form-label">Created Date</label>
                <div className="input-group">
                  <span className="input-group-text"><i className="bi bi-calendar"></i></span>
                  <input
                    type="date"
                    className="form-control"
                    value={filterDate}
                    onChange={(e) => setFilterDate(e.target.value)}
                  />
                  {filterDate && (
                    <button className="btn btn-outline-secondary" type="button" onClick={clearDateFilter}>
                      <i className="bi bi-x"></i>
                    </button>
                  )}
                </div>
              </div>
              <div className="col-md-8 d-flex align-items-end">
                <button className="btn btn-outline-primary w-100" onClick={handleSearch} disabled={loading}>
                  <i className="bi bi-funnel me-2"></i>Apply Filters
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="row mb-4">
        <div className="col-md-3">
          <div className="card bg-primary text-white">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h6>Total Roles</h6>
                  <h3>{totalElements}</h3>
                </div>
                <i className="bi bi-shield fs-1 opacity-50"></i>
              </div>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card bg-success text-white">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h6>Active Roles</h6>
                  <h3>{totalElements}</h3>
                </div>
                <i className="bi bi-check-circle fs-1 opacity-50"></i>
              </div>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card bg-info text-white">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h6>Latest Role</h6>
                  <h6 className="mb-0">{roles.length > 0 ? roles[0]?.roleName : 'N/A'}</h6>
                </div>
                <i className="bi bi-clock-history fs-1 opacity-50"></i>
              </div>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card bg-warning text-white">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h6>Pages</h6>
                  <h3>{totalPages}</h3>
                </div>
                <i className="bi bi-files fs-1 opacity-50"></i>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="card shadow">
        <div className="card-body">
          <div className="table-responsive">
            <table className="table table-hover">
              <thead>
                <tr>
                  <th style={{ width: '80px' }}>ID</th>
                  <th style={{ cursor: 'pointer', width: '250px' }} onClick={() => handleSort('roleName')}>
                    Role <i className={`bi ${getSortIcon('roleName')} ms-1`}></i>
                  </th>
                  <th style={{ width: '200px' }}>Created</th>
                  <th style={{ width: '150px' }}>Users</th>
                  <th style={{ width: '250px' }} className="text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {roles.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="text-center py-4">
                      <div className="text-muted">
                        <i className="bi bi-shield fs-1 mb-3 d-block"></i>
                        No roles found
                      </div>
                      {(searchQuery || filterDate) && (
                        <button className="btn btn-outline-primary mt-2" onClick={handleReset}>
                          <i className="bi bi-eraser me-2"></i>Clear Filters
                        </button>
                      )}
                    </td>
                  </tr>
                ) : (
                  roles.map((role) => (
                    <tr key={role.roleId}>
                      <td><span className="badge bg-secondary">#{role.roleId}</span></td>
                      <td>
                        <div className="d-flex align-items-center">
                          <div className="bg-primary bg-opacity-10 text-primary rounded-circle d-flex align-items-center justify-content-center me-3" 
                               style={{width: '40px', height: '40px'}}>
                            <i className="bi bi-shield"></i>
                          </div>
                          <div>
                            <strong>{role.roleName}</strong>
                          </div>
                        </div>
                      </td>
                      <td><small>{formatDate(role.createdAt)}</small></td>
                      <td><span className="badge bg-info"><i className="bi bi-people me-1"></i>0</span></td>
                      <td>
                        <div className="d-flex justify-content-center gap-2">
                          <button 
                            className="btn btn-sm btn-outline-info"
                            onClick={() => navigate(`/role-details/${role.roleId}`)}
                          >
                            <i className="bi bi-eye"></i> View
                          </button>
                          <button 
                            className="btn btn-sm btn-outline-primary"
                            onClick={() => navigate(`/edit-role/${role.roleId}`)}
                          >
                            <i className="bi bi-pencil"></i> Edit
                          </button>
                          <button 
                            className="btn btn-sm btn-outline-danger"
                            onClick={() => {
                              setSelectedRole(role)
                              setShowDeleteConfirm(true)
                            }}
                          >
                            <i className="bi bi-trash"></i> Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {totalPages > 0 && (
            <div className="d-flex flex-wrap justify-content-between align-items-center mt-4">
              <div className="d-flex align-items-center gap-2">
                <small className="text-muted">
                  Showing {currentPage * pageSize + 1}-{Math.min((currentPage + 1) * pageSize, totalElements)} of {totalElements} roles
                </small>
                {(searchQuery || filterDate) && <span className="badge bg-info">Filtered</span>}
              </div>
              
              <nav>
                <ul className="pagination pagination-sm mb-0">
                    <button className="btn btn-secondary" onClick={() => navigate(-1)} disabled={loading}>Back</button>
                </ul>
              </nav>
            </div>
          )}
        </div>
        
        <div className="card-footer">
          <div className="d-flex justify-content-between align-items-center">
             
          </div>
        </div>
      </div>
    </div>
  )
}

export default RoleManagement