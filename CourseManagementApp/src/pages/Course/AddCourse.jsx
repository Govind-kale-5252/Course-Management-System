import React, { useState, useEffect } from 'react'
import { toast } from 'react-toastify'
import { useNavigate } from 'react-router-dom'
import { createCourse } from '../../services/courseService'
import { getAllTeachers } from '../../services/userService'
import { getAllDepartments } from '../../services/departmentService'

function AddCourse() {
const [formData, setFormData] = useState({
    code: '',
    name: '',
    teacherId: '',
    departmentId: ''
  })
  const [teachers, setTeachers] = useState([])
  const [departments, setDepartments] = useState([])
  const [loading, setLoading] = useState(false)
  const [loadingOptions, setLoadingOptions] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    fetchOptions()
  }, [])

  const fetchOptions = async () => {
    try {
      const [teachersData, deptsData] = await Promise.all([
        getAllTeachers(),
        getAllDepartments()
      ])
      
      setTeachers(Array.isArray(teachersData) ? teachersData : [])
      setDepartments(Array.isArray(deptsData) ? deptsData : [])
    } catch (error) {
      toast.error('Failed to load teachers/departments')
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
    if (!formData.code.trim()) return toast.warn('Enter course code')
    if (!formData.name.trim()) return toast.warn('Enter course name')
    if (!formData.teacherId) return toast.warn('Select teacher')
    if (!formData.departmentId) return toast.warn('Select department')

    setLoading(true)
    try {
      const result = await createCourse(formData)
      console.log('API Response:', result)
      
      if (result?.courseId) {
        toast.success('Course Added successfully!')
        setFormData({
          code: '',
          name: '',
          teacherId: '',
          departmentId: ''
        })
        
      } else {
        toast.error('Failed to create course')
      }
    } catch (error) {
      console.log('API Error:', error)
      toast.error(error.message || 'Error creating course')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className='container mt-4'>
      <div className='card'>
        <div className='card-header bg-primary text-white'>
          <h3>Add Course</h3>
        </div>
        <div className='card-body'>
          <div className='row justify-content-center'>
            <div className='col-md-8'>
              <div className='row'>
                <div className='col-md-6 mb-3'>
                  <label className='form-label'>Course Code *</label>
                  <input
                    type='text'
                    name='code'
                    className='form-control'
                    placeholder='e.g. CS101, MATH201'
                    value={formData.code}
                    onChange={handleChange}
                    disabled={loading}
                    maxLength={20}
                  />
                  <small className='text-muted'>Max 20 characters</small>
                </div>

                <div className='col-md-6 mb-3'>
                  <label className='form-label'>Course Name *</label>
                  <input
                    type='text'
                    name='name'
                    className='form-control'
                    placeholder='e.g. Introduction to Programming'
                    value={formData.name}
                    onChange={handleChange}
                    disabled={loading}
                    maxLength={100}
                  />
                  <small className='text-muted'>Max 100 characters</small>
                </div>

                <div className='col-md-6 mb-3'>
                  <label className='form-label'>Teacher *</label>
                  <select
                    name='teacherId'
                    className='form-select'
                    value={formData.teacherId}
                    onChange={handleChange}
                    disabled={loading || loadingOptions}
                  >
                    <option value=''>Select Teacher</option>
                    {teachers.map((teacher) => (
                      <option key={teacher.userId} value={teacher.userId}>
                        {teacher.name} ({teacher.email})
                      </option>
                    ))}
                  </select>
                </div>

                <div className='col-md-6 mb-3'>
                  <label className='form-label'>Department *</label>
                  <select
                    name='departmentId'
                    className='form-select'
                    value={formData.departmentId}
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
                      code: '',
                      name: '',
                      teacherId: '',
                      departmentId: ''
                    })}
                    disabled={loading}
                  >
                    Clear All
                  </button>
                  <button
                    className='btn btn-success'
                    onClick={handleSubmit}
                    disabled={loading || loadingOptions}
                  >
                    {loading ? 'Creating...' : 'Create Course'}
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

export default AddCourse