import React, { useState, useEffect } from 'react'
import { toast } from 'react-toastify'
import { useNavigate, useParams, Link } from 'react-router-dom'
import { getCourseById, updateCourse } from '../../services/courseService'
import { getAllTeachers } from '../../services/userService'
import { getAllDepartments } from '../../services/departmentService'

function EditCourse() {
  const navigate = useNavigate()
  const { id } = useParams()
  
  const [formData, setFormData] = useState({
    code: '',
    name: '',
    teacherId: '',
    departmentId: ''
  })
  const [originalData, setOriginalData] = useState({
    code: '',
    name: '',
    teacherId: '',
    departmentId: ''
  })
  const [teachers, setTeachers] = useState([])
  const [departments, setDepartments] = useState([])
  const [loading, setLoading] = useState(false)
  const [loadingData, setLoadingData] = useState(true)
  const [hasChanges, setHasChanges] = useState(false)

  // Fetch course data and options
  useEffect(() => {
    fetchCourseData()
  }, [id])

  // Check for changes
  useEffect(() => {
    const changed = 
      formData.code !== originalData.code ||
      formData.name !== originalData.name ||
      formData.teacherId !== originalData.teacherId ||
      formData.departmentId !== originalData.departmentId
    setHasChanges(changed)
  }, [formData, originalData])

  const fetchCourseData = async () => {
    try {
      setLoadingData(true)
      
      // Fetch course data and options in parallel
      const [courseData, teachersData, deptsData] = await Promise.all([
        getCourseById(id),
        getAllTeachers(),
        getAllDepartments()
      ])
      
      setFormData({
        code: courseData.code || '',
        name: courseData.name || '',
        teacherId: courseData.teacherId || '',
        departmentId: courseData.departmentId || ''
      })
      
      setOriginalData({
        code: courseData.code || '',
        name: courseData.name || '',
        teacherId: courseData.teacherId || '',
        departmentId: courseData.departmentId || ''
      })
      
      setTeachers(Array.isArray(teachersData) ? teachersData : [])
      setDepartments(Array.isArray(deptsData) ? deptsData : [])
      
    } catch (error) {
      console.error('Fetch Error:', error)
      toast.error('Error loading course data')
      navigate('/courses')
    } finally {
      setLoadingData(false)
    }
  }

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!formData.code.trim()) {
      toast.warn('Enter course code')
      return
    }
    
    if (!formData.name.trim()) {
      toast.warn('Enter course name')
      return
    }
    
    if (!formData.teacherId) {
      toast.warn('Select teacher')
      return
    }
    
    if (!formData.departmentId) {
      toast.warn('Select department')
      return
    }
    
    if (!hasChanges) {
      toast.info('No changes made')
      return
    }
    
    setLoading(true)
    try {
      const result = await updateCourse(id, formData)
      console.log('Update Response:', result)
      
      if (result?.courseId) {
        toast.success('✅ Course updated successfully!')
        setOriginalData(formData)
        setHasChanges(false)
        
        // Navigate to course details after success
        setTimeout(() => {
          navigate(`/course-details/${id}`)
        }, 1500)
      } else {
        toast.error('Failed to update course')
      }
    } catch (error) {
      console.log('API Error:', error)
      toast.error(error.message || 'Error updating course')
    } finally {
      setLoading(false)
    }
  }

  const handleReset = () => {
    setFormData(originalData)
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
          <p className="mt-2">Loading course data...</p>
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
              Edit Course
            </h3>
            <small>Course ID: {id}</small>
          </div>
          <div>
            <Link 
              to={`/course-details/${id}`}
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
                      required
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
                      required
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
                      disabled={loading}
                      required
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
                      disabled={loading}
                      required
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
                          Update Course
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
              Fields marked with * are required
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

export default EditCourse