import React, { useState, useEffect } from 'react'
import { toast } from 'react-toastify'
import { useNavigate, useParams, Link } from 'react-router-dom'
import { getDepartmentById, updateDepartment } from '../../services/departmentService'

function EditDepartment() {
  const navigate = useNavigate()
  const { id } = useParams()
  
  const [departmentName, setDepartmentName] = useState('')
  const [loading, setLoading] = useState(false)
  const [loadingData, setLoadingData] = useState(true)
  const [originalDepartmentName, setOriginalDepartmentName] = useState('')
  const [hasChanges, setHasChanges] = useState(false)

  // Fetch department data
  useEffect(() => {
    fetchDepartmentData()
  }, [id])

  // Check for changes
  useEffect(() => {
    setHasChanges(departmentName !== originalDepartmentName)
  }, [departmentName, originalDepartmentName])

  const fetchDepartmentData = async () => {
    try {
      setLoadingData(true)
      const deptData = await getDepartmentById(id)
      
      setDepartmentName(deptData.deptName || '')
      setOriginalDepartmentName(deptData.deptName || '')
      
    } catch (error) {
      console.error('Fetch Error:', error)
      toast.error('Error loading department data')
      navigate('/departments')
    } finally {
      setLoadingData(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!departmentName.trim()) {
      toast.warn('Enter department name')
      return
    }
    
    if (departmentName.trim() === originalDepartmentName) {
      toast.info('No changes made')
      return
    }
    
    setLoading(true)
    try {
      const result = await updateDepartment(id, { deptName: departmentName.trim() })
      console.log('Update Response:', result)
      
      if (result?.deptId) {
        toast.success('✅ Department updated successfully!')
        setOriginalDepartmentName(departmentName)
        setHasChanges(false)
        
        // Navigate to department details after success
        setTimeout(() => {
          navigate(`/department-details/${id}`)
        }, 1500)
      } else {
        toast.error('Failed to update department')
      }
    } catch (error) {
      console.log('API Error:', error)
      toast.error(error.message || 'Error updating department')
    } finally {
      setLoading(false)
    }
  }

  const handleReset = () => {
    setDepartmentName(originalDepartmentName)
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
          <p className="mt-2">Loading department data...</p>
        </div>
      </div>
    )
  }

  return (
    <div className='container mt-4'>
      <div className='card shadow'>
        <div className='card-header bg-primary text-white d-flex justify-content-between align-items-center'>
          <div>
            <h3 className="mb-0">
              <i className="bi bi-pencil-square me-2"></i>
              Edit Department
            </h3>
            <small>Department ID: {id}</small>
          </div>
          <div>
            <Link 
              to={`/department-details/${id}`}
              className="btn btn-light btn-sm"
            >
              <i className="bi bi-eye me-1"></i>
              View Details
            </Link>
          </div>
        </div>
        
        <div className='card-body'>
          <form onSubmit={handleSubmit}>
            <div className='row justify-content-center'>
              <div className='col-md-8'>
                <div className="mb-4">
                  <h5>
                    <i className="bi bi-building text-primary me-2"></i>
                    Department Information
                  </h5>
                  <p className="text-muted">Update department details below</p>
                </div>

                <div className='mb-3'>
                  <label className='form-label fw-bold'>
                    Department Name *
                    <span className="text-danger"> *</span>
                  </label>
                  <input
                    type='text'
                    className='form-control form-control-lg'
                    placeholder='Enter department name'
                    value={departmentName}
                    onChange={(e) => setDepartmentName(e.target.value)}
                    maxLength={50}
                    disabled={loading}
                    required
                  />
                  <div className="form-text">
                    <i className="bi bi-info-circle me-1"></i>
                    Current: {originalDepartmentName}
                  </div>
                </div>

                <div className='d-flex justify-content-between mt-4 pt-3 border-top'>
                  <button
                    type="button"
                    className='btn btn-secondary'
                    onClick={handleCancel}
                    disabled={loading}
                  >
                    <i className="bi bi-arrow-left me-2"></i>
                    Cancel
                  </button>
                  
                  <div className="d-flex gap-2">
                    <button
                      type="button"
                      className='btn btn-outline-warning'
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
                          Update Department
                        </>
                      )}
                    </button>
                  </div>
                </div>
                
                {hasChanges && (
                  <div className="alert alert-warning mt-3 mb-0" role="alert">
                    <i className="bi bi-exclamation-triangle me-2"></i>
                    <strong>Warning:</strong> You have unsaved changes. Don't forget to save!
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

export default EditDepartment