import React, { useState, useEffect } from 'react'
import { toast } from 'react-toastify'
import { useNavigate } from 'react-router-dom'
import { register, getRoles, getDepartments } from '../../services/authService'

function Register() {
  const [formData, setFormData] = useState({
    name: '', email: '', password: '', dateOfBirth: '',
    gender: '', mobile: '', location: '', status: 'ACTIVE',
    roleId: '', deptId: ''
  })
  const [roles, setRoles] = useState([])
  const [departments, setDepartments] = useState([])
  const [loading, setLoading] = useState(false)
  const [loadingOptions, setLoadingOptions] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    Promise.all([getRoles(), getDepartments()])
      .then(([rolesData, deptsData]) => {
        setRoles(Array.isArray(rolesData) ? rolesData : [])
        setDepartments(Array.isArray(deptsData) ? deptsData : [])
      })
      .catch(() => toast.error('Failed to load roles/departments'))
      .finally(() => setLoadingOptions(false))
  }, [])

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const validateForm = () => {
    if (!formData.name.trim()) return 'Name is required'
    if (!formData.email.trim()) return 'Email is required'
    if (!/\S+@\S+\.\S+/.test(formData.email)) return 'Invalid email format'
    if (!formData.password.trim()) return 'Password is required'
    if (formData.password.length < 6) return 'Password must be at least 6 characters'
    if (!formData.dateOfBirth) return 'Date of birth is required'
    if (!formData.gender) return 'Gender is required'
    if (!formData.mobile.trim()) return 'Mobile number is required'
    if (!/^\d{10}$/.test(formData.mobile.replace(/\D/g, ''))) return 'Invalid mobile number'
    if (!formData.location.trim()) return 'Location is required'
    if (!formData.roleId) return 'Role is required'
    if (!formData.deptId) return 'Department is required'
    return ''
  }

  const handleClearAll = () => {
    setFormData({
      name: '', email: '', password: '', dateOfBirth: '',
      gender: '', mobile: '', location: '', status: 'ACTIVE',
      roleId: '', deptId: ''
    })
  }

  const handleSubmit = async () => {
    const error = validateForm()
    if (error) return toast.warn(error)

    setLoading(true)
    try {
      const result = await register(formData)
      if (result?.userId) {
        toast.success('Registration successful! ')
        setFormData({ 
          name: '', email: '', password: '', dateOfBirth: '',
          gender: '', mobile: '', location: '', status: 'ACTIVE',
          roleId: '', deptId: '' 
        })
        setTimeout(() => {
          navigate('/')
        }, 1000)
      }
    } catch (error) {
      const msg = error.response?.data?.message || 'Registration failed'
      toast.error(msg)
      setFormData(prev => ({ ...prev, password: '' }))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className='container mt-5'>
      <div className='row justify-content-center'>
        <div className='col-md-6'>
          <div className='card shadow'>
            <div className='card-header bg-primary text-white text-center py-3'>
              <h3 className='mb-0'>Create New Account</h3>
            </div>
            <div className='card-body p-4'>
              
              {!loadingOptions && roles.length === 0 && (
                <div className='alert alert-warning py-2'>
                  <i className="bi bi-exclamation-triangle-fill me-2"></i>
                  No roles found. Contact administrator.
                </div>
              )}
              
              <div className='row'>
                <div className='col-md-6 mb-3'>
                  <label className='form-label fw-bold'>Full Name *</label>
                  <input 
                    type='text' 
                    name='name' 
                    className='form-control'
                    placeholder='Enter your full name'
                    value={formData.name} 
                    onChange={handleChange} 
                    disabled={loading} 
                  />
                </div>

                <div className='col-md-6 mb-3'>
                  <label className='form-label fw-bold'>Email *</label>
                  <input 
                    type='email' 
                    name='email' 
                    className='form-control'
                    placeholder='Enter your email'
                    value={formData.email} 
                    onChange={handleChange} 
                    disabled={loading} 
                  />
                </div>

                <div className='col-md-6 mb-3'>
                  <label className='form-label fw-bold'>Password *</label>
                  <input 
                    type='password' 
                    name='password' 
                    className='form-control'
                    placeholder='Min 6 characters' 
                    value={formData.password} 
                    onChange={handleChange} 
                    disabled={loading} 
                  />
                </div>

                <div className='col-md-6 mb-3'>
                  <label className='form-label fw-bold'>Date of Birth *</label>
                  <input 
                    type='date' 
                    name='dateOfBirth' 
                    className='form-control'
                    value={formData.dateOfBirth} 
                    onChange={handleChange} 
                    disabled={loading} 
                    max={new Date().toISOString().split('T')[0]} 
                  />
                </div>

                <div className='col-md-6 mb-3'>
                  <label className='form-label fw-bold'>Gender *</label>
                  <select 
                    name='gender' 
                    className='form-select' 
                    value={formData.gender} 
                    onChange={handleChange} 
                    disabled={loading}
                  >
                    <option value=''>Select Gender</option>
                    <option value='MALE'>Male</option>
                    <option value='FEMALE'>Female</option>
                    <option value='OTHER'>Other</option>
                  </select>
                </div>

                <div className='col-md-6 mb-3'>
                  <label className='form-label fw-bold'>Mobile *</label>
                  <input 
                    type='tel' 
                    name='mobile' 
                    className='form-control'
                    placeholder='10 digit number' 
                    value={formData.mobile} 
                    onChange={handleChange} 
                    disabled={loading} 
                  />
                </div>

                <div className='col-md-6 mb-3'>
                  <label className='form-label fw-bold'>Location *</label>
                  <input 
                    type='text' 
                    name='location' 
                    className='form-control'
                    placeholder='City/State' 
                    value={formData.location} 
                    onChange={handleChange} 
                    disabled={loading} 
                  />
                </div>

                <div className='col-md-6 mb-3'>
                  <label className='form-label fw-bold'>Status</label>
                  <select 
                    name='status' 
                    className='form-select' 
                    value={formData.status} 
                    onChange={handleChange} 
                    disabled={loading}
                  >
                    <option value='ACTIVE'>Active</option>
                    <option value='INACTIVE'>Inactive</option>
                  </select>
                </div>

                <div className='col-md-6 mb-3'>
                  <label className='form-label fw-bold'>Role *</label>
                  {loadingOptions ? (
                    <div className="text-muted">
                      <span className="spinner-border spinner-border-sm me-2"></span>
                      Loading...
                    </div>
                  ) : (
                    <select 
                      name='roleId' 
                      className='form-select' 
                      value={formData.roleId} 
                      onChange={handleChange} 
                      disabled={loading || roles.length === 0}
                    >
                      <option value=''>Select Role</option>
                      {roles.map(r => (
                        <option key={r.roleId} value={r.roleId}>{r.roleName}</option>
                      ))}
                    </select>
                  )}
                </div>

                <div className='col-md-6 mb-3'>
                  <label className='form-label fw-bold'>Department *</label>
                  {loadingOptions ? (
                    <div className="text-muted">
                      <span className="spinner-border spinner-border-sm me-2"></span>
                      Loading...
                    </div>
                  ) : (
                    <select 
                      name='deptId' 
                      className='form-select' 
                      value={formData.deptId} 
                      onChange={handleChange} 
                      disabled={loading || departments.length === 0}
                    >
                      <option value=''>Select Department</option>
                      {departments.map(d => (
                        <option key={d.deptId} value={d.deptId}>{d.deptName}</option>
                      ))}
                    </select>
                  )}
                </div>
              </div>

              <div className='d-flex justify-content-between mt-4'>
                <button
                  type="button"
                  className='btn btn-outline-secondary px-4'
                  onClick={handleClearAll}
                  disabled={loading}
                >
                  <i className="bi bi-eraser me-2"></i>
                  Clear All
                </button>
                <button 
                  type="button" 
                  className='btn btn-primary px-5'
                  onClick={handleSubmit} 
                  disabled={loading || loadingOptions}
                >
                  {loading ? (
                    <>
                      <span className='spinner-border spinner-border-sm me-2'></span>
                      Registering...
                    </>
                  ) : (
                    <>
                      <i className="bi bi-check-circle me-2"></i>
                      Register
                    </>
                  )}
                </button>
              </div>
              
              <div className='text-center mt-4'>
                <span className='text-muted'>Already have an account? </span>
                <button
                  type="button"
                  className='btn btn-link p-0 fw-bold text-decoration-none'
                  onClick={() => navigate('/')}
                  disabled={loading}
                >
                  Login here
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Register