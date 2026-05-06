import React, { useState, useEffect } from 'react'
import { toast } from 'react-toastify'
import { useNavigate, useParams } from 'react-router-dom'
import { getUserById, updateUser } from '../../services/userService'
import { getAllRoles } from '../../services/roleService'
import { getAllDepartments } from '../../services/departmentService'

function EditUser() {
  const navigate = useNavigate()
  const { id } = useParams()
  
  // create state members
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [dateOfBirth, setDateOfBirth] = useState('')
  const [gender, setGender] = useState('')
  const [mobile, setMobile] = useState('')
  const [location, setLocation] = useState('')
  const [status, setStatus] = useState('ACTIVE')
  const [roleId, setRoleId] = useState('')
  const [deptId, setDeptId] = useState('')
  const [roles, setRoles] = useState([])
  const [departments, setDepartments] = useState([])
  const [loading, setLoading] = useState(false)
  const [loadingData, setLoadingData] = useState(true)

  // fetch user data and options from database
  useEffect(() => {
    if (id) {
      fetchData()
    }
  }, [id])

  const fetchData = async () => {
    try {
      setLoadingData(true)
      
      // Fetch all data in parallel
      const [userData, rolesData, deptsData] = await Promise.all([
        getUserById(id),
        getAllRoles(),
        getAllDepartments()
      ])
      
      console.log('✅ User Data:', userData)
      console.log('✅ Roles Data:', rolesData)
      console.log('✅ Departments Data:', deptsData)
      
      // Set user data from database
      setName(userData.name || '')
      setEmail(userData.email || '')
      setDateOfBirth(userData.dateOfBirth || '')
      setGender(userData.gender || '')
      setMobile(userData.mobile || '')
      setLocation(userData.location || '')
      setStatus(userData.status || 'ACTIVE')
      setRoleId(userData.roleId?.toString() || '')
      setDeptId(userData.deptId?.toString() || '')
      
      // Set roles and departments from database
      setRoles(Array.isArray(rolesData) ? rolesData : [])
      setDepartments(Array.isArray(deptsData) ? deptsData : [])
      
    } catch (error) {
      console.error('❌ Fetch Error:', error)
      toast.error('Error while fetching data from database')
      navigate('/users')
    } finally {
      setLoadingData(false)
    }
  }

  const onBack = () => {
    navigate(-1)
  }

  // click event handler
  const onUpdate = async () => {
    if (!name.trim()) {
      toast.warn('Please enter name')
    } else if (!email.trim()) {
      toast.warn('Please enter email')
    } else if (!mobile.trim()) {
      toast.warn('Please enter mobile number')
    } else if (!dateOfBirth) {
      toast.warn('Please enter date of birth')
    } else if (!gender) {
      toast.warn('Please select gender')
    } else if (!location.trim()) {
      toast.warn('Please enter location')
    } else if (!roleId) {
      toast.warn('Please select role')
    } else if (!deptId) {
      toast.warn('Please select department')
    } else if (password.length > 0 && confirmPassword.length === 0) {
      toast.warn('Please confirm password')
    } else if (password.length > 0 && password !== confirmPassword) {
      toast.warn('Password does not match')
    } else {
      setLoading(true)
      try {
        // prepare user data
        const userData = {
          name: name.trim(),
          email: email.trim(),
          dateOfBirth: dateOfBirth,
          gender: gender,
          mobile: mobile.trim(),
          location: location.trim(),
          status: status,
          roleId: parseInt(roleId),
          deptId: parseInt(deptId)
        }

        // only add password if provided
        if (password.trim().length > 0) {
          userData.password = password
        }

        console.log('📤 Updating user:', userData)
        
        // call the update API
        const result = await updateUser(id, userData)
        console.log('✅ Update Response:', result)

        if (result?.userId) {
          toast.success('User updated successfully')
          navigate('/user-management')
        } else {
          toast.error('Error while updating the user')
        }
      } catch (error) {
        console.error('❌ Update Error:', error)
        toast.error(error.response?.data?.message || 'Error while updating the user')
      } finally {
        setLoading(false)
      }
    }
  }

  if (loadingData) {
    return (
      <div className='container mt-5'>
        <div className='text-center py-5'>
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className='mt-3'>Loading data from database...</p>
        </div>
      </div>
    )
  }

  return (
    <div className='container mt-4'>
      <div className='card shadow'>
        <div className='card-header bg-primary text-white py-3'>
          <h3 className='mb-0'>Edit User</h3>
        </div>
        <div className='card-body p-4'>
          <div className='row'>
            <div className='col-md-6 mb-3'>
              <label className='form-label fw-bold'>Name *</label>
              <input
                onChange={(e) => setName(e.target.value)}
                type='text'
                className='form-control'
                value={name}
                disabled={loading}
                placeholder='Enter full name'
              />
            </div>
            
            <div className='col-md-6 mb-3'>
              <label className='form-label fw-bold'>Email *</label>
              <input
                onChange={(e) => setEmail(e.target.value)}
                type='email'
                className='form-control'
                value={email}
                disabled={loading}
                placeholder='Enter email'
              />
            </div>

            <div className='col-md-6 mb-3'>
              <label className='form-label fw-bold'>Mobile Number *</label>
              <input
                onChange={(e) => setMobile(e.target.value)}
                type='tel'
                className='form-control'
                value={mobile}
                disabled={loading}
                placeholder='10 digit mobile number'
              />
            </div>

            <div className='col-md-6 mb-3'>
              <label className='form-label fw-bold'>Date of Birth *</label>
              <input
                onChange={(e) => setDateOfBirth(e.target.value)}
                type='date'
                className='form-control'
                value={dateOfBirth}
                disabled={loading}
                max={new Date().toISOString().split('T')[0]}
              />
            </div>

            <div className='col-md-6 mb-3'>
              <label className='form-label fw-bold'>Gender *</label>
              <select
                onChange={(e) => setGender(e.target.value)}
                className='form-select'
                value={gender}
                disabled={loading}
              >
                <option value=''>Select Gender</option>
                <option value='MALE'>Male</option>
                <option value='FEMALE'>Female</option>
                <option value='OTHER'>Other</option>
              </select>
            </div>

            <div className='col-md-6 mb-3'>
              <label className='form-label fw-bold'>Location *</label>
              <input
                onChange={(e) => setLocation(e.target.value)}
                type='text'
                className='form-control'
                value={location}
                disabled={loading}
                placeholder='Enter city/state'
              />
            </div>

            <div className='col-md-6 mb-3'>
              <label className='form-label fw-bold'>Status</label>
              <select
                onChange={(e) => setStatus(e.target.value)}
                className='form-select'
                value={status}
                disabled={loading}
              >
                <option value='ACTIVE'>Active</option>
                <option value='INACTIVE'>Inactive</option>
                <option value='SUSPENDED'>Suspended</option>
              </select>
            </div>

            <div className='col-md-6 mb-3'>
              <label className='form-label fw-bold'>Role *</label>
              <select
                onChange={(e) => setRoleId(e.target.value)}
                className='form-select'
                value={roleId}
                disabled={loading || roles.length === 0}
              >
                <option value=''>Select Role</option>
                {roles.map(role => (
                  <option key={role.roleId} value={role.roleId}>
                    {role.roleName}
                  </option>
                ))}
              </select>
              {roles.length === 0 && (
                <small className='text-danger'>No roles available</small>
              )}
            </div>

            <div className='col-md-6 mb-3'>
              <label className='form-label fw-bold'>Department *</label>
              <select
                onChange={(e) => setDeptId(e.target.value)}
                className='form-select'
                value={deptId}
                disabled={loading || departments.length === 0}
              >
                <option value=''>Select Department</option>
                {departments.map(dept => (
                  <option key={dept.deptId} value={dept.deptId}>
                    {dept.deptName}
                  </option>
                ))}
              </select>
              {departments.length === 0 && (
                <small className='text-danger'>No departments available</small>
              )}
            </div>

            <div className='col-md-6 mb-3'>
              <label className='form-label fw-bold'>New Password</label>
              <input
                onChange={(e) => setPassword(e.target.value)}
                type='password'
                className='form-control'
                value={password}
                placeholder='Leave empty to keep current'
                disabled={loading}
              />
            </div>

            <div className='col-md-6 mb-3'>
              <label className='form-label fw-bold'>Confirm Password</label>
              <input
                onChange={(e) => setConfirmPassword(e.target.value)}
                type='password'
                className='form-control'
                value={confirmPassword}
                placeholder='Confirm new password'
                disabled={loading}
              />
            </div>
          </div>

          <div className='d-flex justify-content-between mt-4'>
            <button
              onClick={onBack}
              className='btn btn-secondary px-4'
              disabled={loading}
            >
              Back to List
            </button>
            <button
              onClick={onUpdate}
              className='btn btn-success px-5'
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className='spinner-border spinner-border-sm me-2'></span>
                  Updating...
                </>
              ) : 'Update User'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default EditUser