import React, { useState } from 'react'
import { toast } from 'react-toastify'
import { useNavigate } from 'react-router-dom'
import { createRole } from '../../services/roleService'

function AddRole() {
  const [roleName, setRoleName] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleSubmit = async () => {
    if (!roleName.trim()) return toast.warn('Enter role name')
    setLoading(true)
    try {
    const result = await createRole({ roleName })
    console.log('API Response:', result) // ← Add this line
    
    if (result?.roleId) {
      toast.success('Role Added successfully!')
      // ...
    }
  } catch (error) {
    console.log('API Error:', error) // ← Add this line
    toast.error(error.message || 'Error creating role')
  } finally {
      setLoading(false)
    }
  }

  return (
    <div className='container mt-4'>
      <div className='card'>
        <div className='card-header bg-primary text-white'>
          <h3>Add Role</h3>
        </div>
        <div className='card-body'>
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
                    onClick={() => setRoleName('')}
                    disabled={loading}
                  >
                    Clear
                  </button>
                  <button
                    className='btn btn-success'
                    onClick={handleSubmit}
                    disabled={loading || !roleName.trim()}
                  >
                    {loading ? 'Creating...' : 'Create Role'}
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

export default AddRole