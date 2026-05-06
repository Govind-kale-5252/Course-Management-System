import React, { useState, useEffect } from 'react'
import { toast } from 'react-toastify'
import { useNavigate } from 'react-router-dom'
import { createUser } from '../../services/userService'
import { getAllRoles } from '../../services/roleService'
import { getAllDepartments } from '../../services/departmentService'

function AddUser() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    dateOfBirth: '',
    gender: '',
    mobile: '',
    location: '',
    status: 'ACTIVE',
    roleId: '',
    deptId: ''
  })
  const [roles, setRoles] = useState([])
  const [departments, setDepartments] = useState([])
  const [loading, setLoading] = useState(false)
  const [loadingOptions, setLoadingOptions] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    fetchOptions()
  }, [])

  const fetchOptions = async () => {
    try {
      const [rolesData, deptsData] = await Promise.all([
        getAllRoles(),
        getAllDepartments()
      ])
      
      setRoles(Array.isArray(rolesData) ? rolesData : [])
      setDepartments(Array.isArray(deptsData) ? deptsData : [])
    } catch (error) {
      toast.error('Failed to load roles/departments')
    } finally {
      setLoadingOptions(false)
    }
  }

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleSubmit = async () => {
    if (!formData.name.trim()) return toast.warn('Enter name')
    if (!formData.email.trim()) return toast.warn('Enter email')
    if (!formData.password.trim()) return toast.warn('Enter password')
    if (!formData.dateOfBirth) return toast.warn('Select date of birth')
    if (!formData.gender) return toast.warn('Select gender')
    if (!formData.mobile.trim()) return toast.warn('Enter mobile number')
    if (!formData.location.trim()) return toast.warn('Enter location')
    if (!formData.roleId) return toast.warn('Select role')
    if (!formData.deptId) return toast.warn('Select department')

    setLoading(true)
    try {
      const result = await createUser(formData)
      console.log('API Response:', result)
      
      if (result?.userId) {
        toast.success('User Added successfully!')
        
      } else {
        toast.error('Failed to create user')
      }
    } catch (error) {
      console.log('API Error:', error)
      toast.error(error.message || 'Error creating user')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className='container mt-4'>
      <div className='card'>
        <div className='card-header bg-primary text-white'>
          <h3>Add User</h3>
        </div>
        <div className='card-body'>
          <div className='row justify-content-center'>
            <div className='col-md-8'>
              <div className='row'>
                <div className='col-md-6 mb-3'>
                  <label className='form-label'>Full Name *</label>
                  <input
                    type='text'
                    name='name'
                    className='form-control'
                    placeholder='John Doe'
                    value={formData.name}
                    onChange={handleChange}
                    disabled={loading}
                  />
                </div>

                <div className='col-md-6 mb-3'>
                  <label className='form-label'>Email *</label>
                  <input
                    type='email'
                    name='email'
                    className='form-control'
                    placeholder='john@example.com'
                    value={formData.email}
                    onChange={handleChange}
                    disabled={loading}
                  />
                </div>

                <div className='col-md-6 mb-3'>
                  <label className='form-label'>Password *</label>
                  <input
                    type='password'
                    name='password'
                    className='form-control'
                    placeholder='Enter password'
                    value={formData.password}
                    onChange={handleChange}
                    disabled={loading}
                  />
                </div>

                <div className='col-md-6 mb-3'>
                  <label className='form-label'>Date of Birth *</label>
                  <input
                    type='date'
                    name='dateOfBirth'
                    className='form-control'
                    value={formData.dateOfBirth}
                    onChange={handleChange}
                    disabled={loading}
                  />
                </div>

                <div className='col-md-6 mb-3'>
                  <label className='form-label'>Gender *</label>
                  <select
                    name='gender'
                    className='form-select'
                    value={formData.gender}
                    onChange={handleChange}
                    disabled={loading}
                    required
                  >
                    <option value=''>Select Gender</option>
                    <option value='MALE'>Male</option>
                    <option value='FEMALE'>Female</option>
                    <option value='OTHER'>Other</option>
                  </select>
                </div>

                <div className='col-md-6 mb-3'>
                  <label className='form-label'>Mobile *</label>
                  <input
                    type='tel'
                    name='mobile'
                    className='form-control'
                    placeholder='+919876543210'
                    value={formData.mobile}
                    onChange={handleChange}
                    disabled={loading}
                  />
                </div>

                <div className='col-md-6 mb-3'>
                  <label className='form-label'>Location *</label>
                  <input
                    type='text'
                    name='location'
                    className='form-control'
                    placeholder='City, State'
                    value={formData.location}
                    onChange={handleChange}
                    disabled={loading}
                  />
                </div>

                <div className='col-md-6 mb-3'>
                  <label className='form-label'>Status *</label>
                  <select
                    name='status'
                    className='form-select'
                    value={formData.status}
                    onChange={handleChange}
                    disabled={loading}
                  >
                    <option value='ACTIVE'>Active</option>
                    <option value='INACTIVE'>Inactive</option>
                    <option value='SUSPENDED'>Suspended</option>
                  </select>
                </div>

                <div className='col-md-6 mb-3'>
                  <label className='form-label'>Role *</label>
                  <select
                    name='roleId'
                    className='form-select'
                    value={formData.roleId}
                    onChange={handleChange}
                    disabled={loading || loadingOptions}
                  >
                    <option value=''>Select Role</option>
                    {roles.map((role) => (
                      <option key={role.roleId} value={role.roleId}>
                        {role.roleName}
                      </option>
                    ))}
                  </select>
                </div>

                <div className='col-md-6 mb-3'>
                  <label className='form-label'>Department *</label>
                  <select
                    name='deptId'
                    className='form-select'
                    value={formData.deptId}
                    onChange={handleChange}
                    disabled={loading || loadingOptions}
                  >
                    <option value=''>Select Department</option>
                    {departments.map((dept) => (
                      <option key={dept.deptId} value={dept.deptId}>
                        {dept.deptName}
                      </option>
                    ))}
                  </select>
                </div>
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
                    onClick={() => setFormData({
                      name: '',
                      email: '',
                      password: '',
                      dateOfBirth: '',
                      gender: '',
                      mobile: '',
                      location: '',
                      status: 'ACTIVE',
                      roleId: '',
                      deptId: ''
                    })}
                    disabled={loading}
                  >
                    Clear All
                  </button>
                  <button
                    className='btn btn-success'
                    onClick={handleSubmit}
                    disabled={loading || loadingOptions || !formData.gender}
                  >
                    {loading ? 'Creating...' : 'Create User'}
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

export default AddUser