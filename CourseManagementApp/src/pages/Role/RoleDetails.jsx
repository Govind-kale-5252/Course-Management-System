import React, { useState, useEffect } from 'react'
import { toast } from 'react-toastify'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { getRoleById } from '../../services/roleService'

function RoleDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  
  const [role, setRole] = useState(null)
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({
    totalUsers: 0,
    activeUsers: 0,
    totalPermissions: 0,
    pendingRequests: 0
  })

  // Load role data
  useEffect(() => {
    loadRoleData()
  }, [id])

  const loadRoleData = async () => {
    try {
      setLoading(true)
      const roleData = await getRoleById(id)
      setRole(roleData)
      
      // Here you can load additional stats if your API provides them
      // For now, using placeholder values
      setStats({
        totalUsers: roleData.userCount || 0,
        activeUsers: roleData.activeUserCount || 0,
        totalPermissions: roleData.permissionCount || 0,
        pendingRequests: roleData.pendingCount || 0
      })
      
    } catch (error) {
      console.error('Error loading role:', error)
      toast.error('Failed to load role details')
      navigate('/roles')
    } finally {
      setLoading(false)
    }
  }

  // Format date
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A'
    
    try {
      const date = new Date(dateString)
      if (isNaN(date.getTime())) return 'N/A'
      
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      })
    } catch (error) {
      return 'N/A'
    }
  }

  if (loading) {
    return (
      <div className="container mt-4">
        <div className="text-center">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-2">Loading role details...</p>
        </div>
      </div>
    )
  }

  if (!role) {
    return (
      <div className="container mt-4">
        <div className="alert alert-danger">
          <h4>Role Not Found</h4>
          <p>The requested role does not exist or has been deleted.</p>
          <button className="btn btn-primary" onClick={() => navigate('/roles')}>
            Back to Roles List
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="container mt-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2>
            <i className="bi bi-shield text-primary me-2"></i>
            Role Details
          </h2>
          <nav aria-label="breadcrumb">
            <ol className="breadcrumb">
              <li className="breadcrumb-item">
                <Link to="/roles">Roles</Link>
              </li>
              <li className="breadcrumb-item active">{role.roleName}</li>
            </ol>
          </nav>
        </div>
        
        <div className="d-flex gap-2">
          <button 
            className="btn btn-outline-secondary btn-sm"
            onClick={() => navigate(-1)}
          >
            <i className="bi bi-arrow-left"></i> Back
          </button>
        </div>
      </div>

      {/* Role Details Card */}
      <div className="card shadow">
        <div className="card-header bg-primary text-white">
          <h4 className="mb-0">
            <i className="bi bi-shield me-2"></i>
            Role Information
          </h4>
        </div>
        
        <div className="card-body">
          <div className="row">
            {/* Role Details */}
            <div className="col-md-8">
              <div className="row mb-3">
                <div className="col-md-6">
                  <div className="mb-3">
                    <label className="form-label fw-bold">Role ID</label>
                    <div className="input-group">
                      <span className="input-group-text">
                        <i className="bi bi-hash"></i>
                      </span>
                      <input 
                        type="text" 
                        className="form-control bg-light" 
                        value={role.roleId} 
                        readOnly 
                      />
                    </div>
                  </div>
                </div>
                
                <div className="col-md-6">
                  <div className="mb-3">
                    <label className="form-label fw-bold">Role Name</label>
                    <div className="input-group">
                      <span className="input-group-text">
                        <i className="bi bi-tag"></i>
                      </span>
                      <input 
                        type="text" 
                        className="form-control bg-light" 
                        value={role.roleName} 
                        readOnly 
                      />
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="row">
                <div className="col-md-6">
                  <div className="mb-3">
                    <label className="form-label fw-bold">Created Date</label>
                    <div className="input-group">
                      <span className="input-group-text">
                        <i className="bi bi-calendar-plus"></i>
                      </span>
                      <input 
                        type="text" 
                        className="form-control bg-light" 
                        value={formatDate(role.createdAt)} 
                        readOnly 
                      />
                    </div>
                  </div>
                </div>
                
                <div className="col-md-6">
                  <div className="mb-3">
                    <label className="form-label fw-bold">Status</label>
                    <div className="input-group">
                      <span className="input-group-text">
                        <i className="bi bi-check-circle"></i>
                      </span>
                      <input 
                        type="text" 
                        className="form-control bg-light text-success" 
                        value="Active" 
                        readOnly 
                      />
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Statistics Section */}
              <div className="card mt-4">
                <div className="card-header bg-light">
                  <h6 className="mb-0">
                    <i className="bi bi-bar-chart me-2"></i>
                    Role Statistics
                  </h6>
                </div>
                <div className="card-body">
                  <div className="row text-center">
                    <div className="col-md-3 mb-3">
                      <div className="border rounded p-3 bg-primary bg-opacity-10">
                        <div className="text-primary fw-bold fs-3">{stats.totalUsers}</div>
                        <small className="text-muted">Total Users</small>
                      </div>
                    </div>
                    <div className="col-md-3 mb-3">
                      <div className="border rounded p-3 bg-success bg-opacity-10">
                        <div className="text-success fw-bold fs-3">{stats.activeUsers}</div>
                        <small className="text-muted">Active Users</small>
                      </div>
                    </div>
                    <div className="col-md-3 mb-3">
                      <div className="border rounded p-3 bg-info bg-opacity-10">
                        <div className="text-info fw-bold fs-3">{stats.totalPermissions}</div>
                        <small className="text-muted">Permissions</small>
                      </div>
                    </div>
                    <div className="col-md-3 mb-3">
                      <div className="border rounded p-3 bg-warning bg-opacity-10">
                        <div className="text-warning fw-bold fs-3">{stats.pendingRequests}</div>
                        <small className="text-muted">Pending</small>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Additional Information */}
              <div className="card mt-4">
                <div className="card-header bg-light">
                  <h6 className="mb-0">
                    <i className="bi bi-info-circle me-2"></i>
                    Additional Information
                  </h6>
                </div>
                <div className="card-body">
                  <table className="table table-sm">
                    <tbody>
                      <tr>
                        <td className="fw-bold" style={{width: '150px'}}>Database ID:</td>
                        <td>{role.roleId}</td>
                      </tr>
                      <tr>
                        <td className="fw-bold">Created On:</td>
                        <td>{formatDate(role.createdAt)}</td>
                      </tr>
                      <tr>
                        <td className="fw-bold">Last Modified:</td>
                        <td>{formatDate(role.createdAt)}</td>
                      </tr>
                      <tr>
                        <td className="fw-bold">Record Status:</td>
                        <td>
                          <span className="badge bg-success">Active</span>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
            
            {/* Action Buttons Sidebar */}
            <div className="col-md-4">
              <div className="card">
                <div className="card-header">
                  <h6 className="mb-0">
                    <i className="bi bi-gear me-2"></i>
                    Actions
                  </h6>
                </div>
                <div className="card-body">
                  <div className="d-grid gap-2">
                    <Link 
                      to={`/edit-role/${id}`}
                      className="btn btn-warning"
                    >
                      <i className="bi bi-pencil me-2"></i>
                      Edit Role
                    </Link>
                    
                    <button 
                      className="btn btn-outline-primary"
                      onClick={() => navigate(`/assign-users/${id}`)}
                    >
                      <i className="bi bi-people me-2"></i>
                      Assign Users
                    </button>
                    
                    <button 
                      className="btn btn-outline-info"
                      onClick={() => navigate(`/role-permissions/${id}`)}
                    >
                      <i className="bi bi-shield-check me-2"></i>
                      Manage Permissions
                    </button>
                    
                    <button 
                      className="btn btn-outline-success"
                      onClick={() => navigate('/add-role')}
                    >
                      <i className="bi bi-plus-circle me-2"></i>
                      Add New Role
                    </button>
                    
                    <button 
                      className="btn btn-outline-secondary"
                      onClick={() => navigate('/roles')}
                    >
                      <i className="bi bi-list-ul me-2"></i>
                      View All Roles
                    </button>
                  </div>
                </div>
              </div>
              
              {/* Quick Stats */}
              <div className="card mt-3">
                <div className="card-header">
                  <h6 className="mb-0">
                    <i className="bi bi-lightning me-2"></i>
                    Quick Stats
                  </h6>
                </div>
                <div className="card-body">
                  <div className="row text-center">
                    <div className="col-6 mb-2">
                      <div className="border rounded p-2">
                        <div className="text-primary fw-bold">{stats.totalUsers}</div>
                        <small className="text-muted">Users</small>
                      </div>
                    </div>
                    <div className="col-6 mb-2">
                      <div className="border rounded p-2">
                        <div className="text-success fw-bold">{stats.activeUsers}</div>
                        <small className="text-muted">Active</small>
                      </div>
                    </div>
                    <div className="col-6">
                      <div className="border rounded p-2">
                        <div className="text-info fw-bold">{stats.totalPermissions}</div>
                        <small className="text-muted">Permissions</small>
                      </div>
                    </div>
                    <div className="col-6">
                      <div className="border rounded p-2">
                        <div className="text-warning fw-bold">{stats.pendingRequests}</div>
                        <small className="text-muted">Pending</small>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <div className="card-footer">
          <div className="d-flex justify-content-between">
            <button 
              className="btn btn-secondary"
              onClick={() => navigate(-1)}
            >
              <i className="bi bi-arrow-left me-2"></i>
              Go Back
            </button>
            
            <div className="d-flex gap-2">
              <button 
                className="btn btn-outline-primary"
                onClick={() => window.print()}
              >
                <i className="bi bi-printer me-2"></i>
                Print
              </button>
              
              <Link 
                to={`/edit-role/${id}`}
                className="btn btn-primary"
              >
                <i className="bi bi-pencil me-2"></i>
                Edit Role
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default RoleDetails