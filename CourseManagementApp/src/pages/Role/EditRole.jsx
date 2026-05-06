import React, { useState, useEffect } from 'react'
import { toast } from 'react-toastify'
import { useNavigate, useParams, Link } from 'react-router-dom'
import { getRoleById, updateRole } from '../../services/roleService'

function EditRole() {
  const navigate = useNavigate()
  const { id } = useParams()
  
  const [roleName, setRoleName] = useState('')
  const [loading, setLoading] = useState(false)
  const [loadingData, setLoadingData] = useState(true)
  const [originalRoleName, setOriginalRoleName] = useState('')
  const [hasChanges, setHasChanges] = useState(false)

  // Fetch role data
  useEffect(() => {
    fetchRoleData()
  }, [id])

  // Check for changes
  useEffect(() => {
    setHasChanges(roleName !== originalRoleName)
  }, [roleName, originalRoleName])

  const fetchRoleData = async () => {
    try {
      setLoadingData(true)
      const roleData = await getRoleById(id)
      
      setRoleName(roleData.roleName || '')
      setOriginalRoleName(roleData.roleName || '')
      
    } catch (error) {
      console.error('Fetch Error:', error)
      toast.error('Error loading role data')
      navigate('/roles')
    } finally {
      setLoadingData(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!roleName.trim()) {
      toast.warn('Enter role name')
      return
    }
    
    if (roleName.trim() === originalRoleName) {
      toast.info('No changes made')
      return
    }
    
    setLoading(true)
    try {
      const result = await updateRole(id, { roleName: roleName.trim() })
      console.log('Update Response:', result)
      
      if (result?.roleId) {
        toast.success('✅ Role updated successfully!')
        setOriginalRoleName(roleName)
        setHasChanges(false)
        
        // Navigate to role details after success
        setTimeout(() => {
          navigate(`/role-details/${id}`)
        }, 1500)
      } else {
        toast.error('Failed to update role')
      }
    } catch (error) {
      console.log('API Error:', error)
      toast.error(error.message || 'Error updating role')
    } finally {
      setLoading(false)
    }
  }

  const handleReset = () => {
    setRoleName(originalRoleName)
    toast.info('Changes reset')
  }

  const handleCancel = () => {
    if (hasChanges) {
      if (window.confirm('You have unsaved changes. Are you sure you want to leave?')) {
        navigate(-1)
      }
    } else {
      navigate(-1)
    }
  }

  if (loadingData) {
    return (
      <div className="container mt-4">
        <div className="text-center">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-2">Loading role data...</p>
        </div>
      </div>
    )
  }

  return (
    <div className='container mt-4'>
      <div className='card'>
        <div className='card-header bg-primary text-white d-flex justify-content-between align-items-center'>
          <div>
            <h3 className="mb-0">
              <i className="bi bi-pencil-square me-2"></i>
              Edit Role
            </h3>
            <small>Role ID: {id}</small>
          </div>
          <div>
            <Link 
              to={`/role-details/${id}`}
              className="btn btn-light btn-sm"
            >
              <i className="bi bi-eye me-1"></i>
              View
            </Link>
          </div>
        </div>
        
        <div className='card-body'>
          <form onSubmit={handleSubmit}>
            <div className='row justify-content-center'>
              <div className='col-md-6'>
                <div className='mb-3'>
                  <label className='form-label'>Role Name *</label>
                  <input
                    type='text'
                    className='form-control'
                    placeholder='e.g. MANAGER'
                    value={roleName}
                    onChange={(e) => setRoleName(e.target.value)}
                    maxLength={50}
                    disabled={loading}
                    required
                  />
                  <small className='text-muted'>Max 50 characters</small>
                </div>

                <div className='d-flex justify-content-between mt-4'>
                  <button
                    type="button"
                    className='btn btn-secondary'
                    onClick={handleCancel}
                    disabled={loading}
                  >
                    <i className="bi bi-arrow-left me-2"></i>
                    Cancel
                  </button>
                  
                  <div>
                    <button
                      type="button"
                      className='btn btn-outline-warning me-2'
                      onClick={handleReset}
                      disabled={loading || !hasChanges}
                    >
                      <i className="bi bi-arrow-counterclockwise me-2"></i>
                      Reset
                    </button>
                    
                    <button
                      type="submit"
                      className='btn btn-success'
                      disabled={loading || !hasChanges}
                    >
                      {loading ? (
                        <>
                          <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                          Updating...
                        </>
                      ) : (
                        <>
                          <i className="bi bi-check-circle me-2"></i>
                          Update Role
                        </>
                      )}
                    </button>
                  </div>
                </div>
                
                {hasChanges && (
                  <div className="alert alert-info mt-3 mb-0" role="alert">
                    <i className="bi bi-info-circle me-2"></i>
                    You have unsaved changes. Don't forget to save!
                  </div>
                )}
              </div>
            </div>
          </form>
        </div>
        
        <div className="card-footer">
          <div className="d-flex justify-content-between align-items-center">
            <small className="text-muted">
              <i className="bi bi-exclamation-circle me-1"></i>
              Field marked with * is required
            </small>
            <small className="text-muted">
              Last loaded: {new Date().toLocaleTimeString()}
            </small>
          </div>
        </div>
      </div>
    </div>
  )
}

export default EditRole