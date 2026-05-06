import React, { useState, useEffect } from 'react'
import { toast } from 'react-toastify'
import { useNavigate } from 'react-router-dom'
import { createEnrollment } from '../../services/enrollmentService'
import { getAllStudents } from '../../services/userService'
import { getAllCourses } from '../../services/courseService'

function AddEnrollment() {
  const [formData, setFormData] = useState({
    studentId: '',
    courseId: ''
  })
  const [students, setStudents] = useState([])
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(false)
  const [loadingOptions, setLoadingOptions] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    fetchOptions()
  }, [])

  const fetchOptions = async () => {
    try {
      const [studentsData, coursesData] = await Promise.all([
        getAllStudents(),
        getAllCourses()
      ])
      
      setStudents(Array.isArray(studentsData) ? studentsData : [])
      setCourses(Array.isArray(coursesData) ? coursesData : [])
    } catch (error) {
      toast.error('Failed to load students/courses')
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
    if (!formData.studentId) return toast.warn('Select student')
    if (!formData.courseId) return toast.warn('Select course')

    setLoading(true)
    try {
      const result = await createEnrollment(formData)
      console.log('API Response:', result)
      
      if (result?.enrollId) {
        toast.success('Enrollment Added successfully!')
        setFormData({
          studentId: '',
          courseId: ''
        })
        navigate('/enrollment-management')
      } else {
        toast.error('Failed to create enrollment')
      }
    } catch (error) {
      console.log('API Error:', error)
      toast.error(error.message || 'Error creating enrollment')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className='container mt-4'>
      <div className='card'>
        <div className='card-header bg-primary text-white'>
          <h3>Enroll Student</h3>
        </div>
        <div className='card-body'>
          <div className='row justify-content-center'>
            <div className='col-md-8'>
              <div className='row'>
                <div className='col-md-6 mb-3'>
                  <label className='form-label'>Student *</label>
                  <select
                    name='studentId'
                    className='form-select'
                    value={formData.studentId}
                    onChange={handleChange}
                    disabled={loading || loadingOptions}
                  >
                    <option value=''>Select Student</option>
                    {students.map((student) => (
                      <option key={student.userId} value={student.userId}>
                        {student.name} ({student.email})
                      </option>
                    ))}
                  </select>
                </div>

                <div className='col-md-6 mb-3'>
                  <label className='form-label'>Course *</label>
                  <select
                    name='courseId'
                    className='form-select'
                    value={formData.courseId}
                    onChange={handleChange}
                    disabled={loading || loadingOptions}
                  >
                    <option value=''>Select Course</option>
                    {courses.map((course) => (
                      <option key={course.courseId} value={course.courseId}>
                        {course.code} - {course.name}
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
                      studentId: '',
                      courseId: ''
                    })}
                    disabled={loading}
                  >
                    Clear All
                  </button>
                  <button
                    className='btn btn-success'
                    onClick={handleSubmit}
                    disabled={loading || loadingOptions || !formData.studentId || !formData.courseId}
                  >
                    {loading ? 'Enrolling...' : 'Enroll Student'}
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

export default AddEnrollment