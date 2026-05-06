import React, { useState } from 'react'
import { toast } from 'react-toastify'
import { useNavigate } from 'react-router-dom'
import { createDepartment } from '../../services/departmentService'

function AddDepartment() {
  const [deptName, setDeptName] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleSubmit = async () => {
    if (!deptName.trim()) return toast.warn('Enter department name')
    setLoading(true)
    try {
      const result = await createDepartment({ deptName })
      console.log('API Response:', result)
      
      if (result?.deptId) {
        toast.success('Department Added successfully!')

      } else {
        toast.error('Failed to create department')
      }
    } catch (error) {
      console.log('API Error:', error)
      toast.error(error.message || 'Error creating department')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className='container mt-4'>
      <div className='card'>
        <div className='card-header bg-primary text-white'>
          <h3>Add Department</h3>
        </div>
        <div className='card-body'>
          <div className='row justify-content-center'>
            <div className='col-md-6'>
              <div className='mb-3'>
                <label className='form-label'>Department Name *</label>
                <input
                  type='text'
                  className='form-control'
                  placeholder='e.g. COMPUTER SCIENCE'
                  value={deptName}
                  onChange={(e) => setDeptName(e.target.value)}
                  maxLength={50}
                  disabled={loading}
                />
                <small className='text-muted'>Max 50 characters</small>
              </div>

              <div className='d-flex justify-content-between mt-4'>
                <button
                  className='btn btn-secondary'
                  onClick={() => navigate(-1)}
                  disabled={loading}
                >
                  Back
                </button>
                <div>
                  <button
                    className='btn btn-outline-secondary me-2'
                    onClick={() => setDeptName('')}
                    disabled={loading}
                  >
                    Clear
                  </button>
                  <button
                    className='btn btn-success'
                    onClick={handleSubmit}
                    disabled={loading || !deptName.trim()}
                  >
                    {loading ? 'Creating...' : 'Create Department'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AddDepartment