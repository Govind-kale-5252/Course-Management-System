import React, { useState, useEffect } from 'react'
import { toast } from 'react-toastify'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { getCourseById } from '../../services/courseService'

function CourseDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  
  const [course, setCourse] = useState(null)
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({
    totalEnrollments: 0,
    activeStudents: 0,
    totalAssignments: 0,
    completedAssignments: 0
  })

  // Load course data
  useEffect(() => {
    loadCourseData()
  }, [id])

  const loadCourseData = async () => {
    try {
      setLoading(true)
      const courseData = await getCourseById(id)
      setCourse(courseData)
      
      // Here you can load additional stats if your API provides them
      // For now, using placeholder values
      setStats({
        totalEnrollments: courseData.enrollmentCount || 0,
        activeStudents: courseData.activeStudentCount || 0,
        totalAssignments: courseData.assignmentCount || 0,
        completedAssignments: courseData.completedAssignmentCount || 0
      })
      
    } catch (error) {
      console.error('Error loading course:', error)
      toast.error('Failed to load course details')
      navigate('/courses')
    } finally {
      setLoading(false)
    }
  }

  // Format date
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A'
    
    try {
      const date = new Date(dateString)
      if (isNaN(date.getTime())) return 'N/A'
      
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      })
    } catch (error) {
      return 'N/A'
    }
  }

  if (loading) {
    return (
      <div className="container mt-4">
        <div className="text-center">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-2">Loading course details...</p>
        </div>
      </div>
    )
  }

  if (!course) {
    return (
      <div className="container mt-4">
        <div className="alert alert-danger">
          <h4>Course Not Found</h4>
          <p>The requested course does not exist or has been deleted.</p>
          <button className="btn btn-primary" onClick={() => navigate('/courses')}>
            Back to Courses List
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="container mt-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2>
            <i className="bi bi-book text-primary me-2"></i>
            Course Details
          </h2>
          <nav aria-label="breadcrumb">
            <ol className="breadcrumb">
              <li className="breadcrumb-item">
                <Link to="/courses">Courses</Link>
              </li>
              <li className="breadcrumb-item active">{course.name}</li>
            </ol>
          </nav>
        </div>
        
        <div className="d-flex gap-2">
          <button 
            className="btn btn-outline-secondary btn-sm"
            onClick={() => window.print()}
            title="Print"
          >
            <i className="bi bi-printer"></i>
          </button>
          <button 
            className="btn btn-outline-secondary btn-sm"
            onClick={() => navigate(-1)}
          >
            <i className="bi bi-arrow-left"></i> Back
          </button>
        </div>
      </div>

      {/* Course Details Card */}
      <div className="card shadow">
        <div className="card-header bg-primary text-white">
          <h4 className="mb-0">
            <i className="bi bi-book me-2"></i>
            Course Information
          </h4>
        </div>
        
        <div className="card-body">
          <div className="row">
            {/* Course Details */}
            <div className="col-md-8">
              <div className="row mb-3">
                <div className="col-md-6">
                  <div className="mb-3">
                    <label className="form-label fw-bold">Course ID</label>
                    <div className="input-group">
                      <span className="input-group-text">
                        <i className="bi bi-hash"></i>
                      </span>
                      <input 
                        type="text" 
                        className="form-control bg-light" 
                        value={course.courseId} 
                        readOnly 
                      />
                    </div>
                  </div>
                </div>
                
                <div className="col-md-6">
                  <div className="mb-3">
                    <label className="form-label fw-bold">Course Code</label>
                    <div className="input-group">
                      <span className="input-group-text">
                        <i className="bi bi-code"></i>
                      </span>
                      <input 
                        type="text" 
                        className="form-control bg-light" 
                        value={course.code} 
                        readOnly 
                      />
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="row mb-3">
                <div className="col-md-12">
                  <div className="mb-3">
                    <label className="form-label fw-bold">Course Name</label>
                    <div className="input-group">
                      <span className="input-group-text">
                        <i className="bi bi-card-text"></i>
                      </span>
                      <input 
                        type="text" 
                        className="form-control bg-light" 
                        value={course.name} 
                        readOnly 
                      />
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="row mb-3">
                <div className="col-md-6">
                  <div className="mb-3">
                    <label className="form-label fw-bold">Teacher</label>
                    <div className="input-group">
                      <span className="input-group-text">
                        <i className="bi bi-person"></i>
                      </span>
                      <input 
                        type="text" 
                        className="form-control bg-light" 
                        value={course.teacherName || 'N/A'} 
                        readOnly 
                      />
                    </div>
                  </div>
                </div>
                
                <div className="col-md-6">
                  <div className="mb-3">
                    <label className="form-label fw-bold">Department</label>
                    <div className="input-group">
                      <span className="input-group-text">
                        <i className="bi bi-building"></i>
                      </span>
                      <input 
                        type="text" 
                        className="form-control bg-light" 
                        value={course.departmentName || 'N/A'} 
                        readOnly 
                      />
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="row">
                <div className="col-md-6">
                  <div className="mb-3">
                    <label className="form-label fw-bold">Created Date</label>
                    <div className="input-group">
                      <span className="input-group-text">
                        <i className="bi bi-calendar-plus"></i>
                      </span>
                      <input 
                        type="text" 
                        className="form-control bg-light" 
                        value={formatDate(course.createdAt)} 
                        readOnly 
                      />
                    </div>
                  </div>
                </div>
                
                <div className="col-md-6">
                  <div className="mb-3">
                    <label className="form-label fw-bold">Status</label>
                    <div className="input-group">
                      <span className="input-group-text">
                        <i className="bi bi-check-circle"></i>
                      </span>
                      <input 
                        type="text" 
                        className="form-control bg-light text-success" 
                        value="Active" 
                        readOnly 
                      />
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Statistics Section */}
              <div className="card mt-4">
                <div className="card-header bg-light">
                  <h6 className="mb-0">
                    <i className="bi bi-bar-chart me-2"></i>
                    Course Statistics
                  </h6>
                </div>
                <div className="card-body">
                  <div className="row text-center">
                    <div className="col-md-3 mb-3">
                      <div className="border rounded p-3 bg-primary bg-opacity-10">
                        <div className="text-primary fw-bold fs-3">{stats.totalEnrollments}</div>
                        <small className="text-muted">Total Enrollments</small>
                      </div>
                    </div>
                    <div className="col-md-3 mb-3">
                      <div className="border rounded p-3 bg-success bg-opacity-10">
                        <div className="text-success fw-bold fs-3">{stats.activeStudents}</div>
                        <small className="text-muted">Active Students</small>
                      </div>
                    </div>
                    <div className="col-md-3 mb-3">
                      <div className="border rounded p-3 bg-info bg-opacity-10">
                        <div className="text-info fw-bold fs-3">{stats.totalAssignments}</div>
                        <small className="text-muted">Assignments</small>
                      </div>
                    </div>
                    <div className="col-md-3 mb-3">
                      <div className="border rounded p-3 bg-warning bg-opacity-10">
                        <div className="text-warning fw-bold fs-3">{stats.completedAssignments}</div>
                        <small className="text-muted">Completed</small>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Additional Information */}
              <div className="card mt-4">
                <div className="card-header bg-light">
                  <h6 className="mb-0">
                    <i className="bi bi-info-circle me-2"></i>
                    Additional Information
                  </h6>
                </div>
                <div className="card-body">
                  <table className="table table-sm">
                    <tbody>
                      <tr>
                        <td className="fw-bold" style={{width: '150px'}}>Database ID:</td>
                        <td>{course.courseId}</td>
                      </tr>
                      <tr>
                        <td className="fw-bold">Teacher ID:</td>
                        <td>{course.teacherId}</td>
                      </tr>
                      <tr>
                        <td className="fw-bold">Department ID:</td>
                        <td>{course.departmentId}</td>
                      </tr>
                      <tr>
                        <td className="fw-bold">Created On:</td>
                        <td>{formatDate(course.createdAt)}</td>
                      </tr>
                      <tr>
                        <td className="fw-bold">Last Modified:</td>
                        <td>{formatDate(course.createdAt)}</td>
                      </tr>
                      <tr>
                        <td className="fw-bold">Record Status:</td>
                        <td>
                          <span className="badge bg-success">Active</span>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
            
            {/* Action Buttons Sidebar */}
            <div className="col-md-4">
              <div className="card">
                <div className="card-header">
                  <h6 className="mb-0">
                    <i className="bi bi-gear me-2"></i>
                    Actions
                  </h6>
                </div>
                <div className="card-body">
                  <div className="d-grid gap-2">
                    <Link 
                      to={`/edit-course/${id}`}
                      className="btn btn-warning"
                    >
                      <i className="bi bi-pencil me-2"></i>
                      Edit Course
                    </Link>
                    
                    <button 
                      className="btn btn-outline-primary"
                      onClick={() => navigate(`/course-enrollments/${id}`)}
                    >
                      <i className="bi bi-people me-2"></i>
                      View Enrollments
                    </button>
                    
                    <button 
                      className="btn btn-outline-info"
                      onClick={() => navigate(`/course-assignments/${id}`)}
                    >
                      <i className="bi bi-journal-text me-2"></i>
                      Manage Assignments
                    </button>
                    
                    <button 
                      className="btn btn-outline-success"
                      onClick={() => navigate('/add-course')}
                    >
                      <i className="bi bi-plus-circle me-2"></i>
                      Add New Course
                    </button>
                    
                    <button 
                      className="btn btn-outline-secondary"
                      onClick={() => navigate('/courses')}
                    >
                      <i className="bi bi-list-ul me-2"></i>
                      View All Courses
                    </button>
                  </div>
                </div>
              </div>
              
              {/* Quick Stats */}
              <div className="card mt-3">
                <div className="card-header">
                  <h6 className="mb-0">
                    <i className="bi bi-lightning me-2"></i>
                    Quick Stats
                  </h6>
                </div>
                <div className="card-body">
                  <div className="row text-center">
                    <div className="col-6 mb-2">
                      <div className="border rounded p-2">
                        <div className="text-primary fw-bold">{stats.totalEnrollments}</div>
                        <small className="text-muted">Enrollments</small>
                      </div>
                    </div>
                    <div className="col-6 mb-2">
                      <div className="border rounded p-2">
                        <div className="text-success fw-bold">{stats.activeStudents}</div>
                        <small className="text-muted">Active</small>
                      </div>
                    </div>
                    <div className="col-6">
                      <div className="border rounded p-2">
                        <div className="text-info fw-bold">{stats.totalAssignments}</div>
                        <small className="text-muted">Assignments</small>
                      </div>
                    </div>
                    <div className="col-6">
                      <div className="border rounded p-2">
                        <div className="text-warning fw-bold">{stats.completedAssignments}</div>
                        <small className="text-muted">Completed</small>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <div className="card-footer">
          <div className="d-flex justify-content-between">
            <button 
              className="btn btn-secondary"
              onClick={() => navigate(-1)}
            >
              <i className="bi bi-arrow-left me-2"></i>
              Go Back
            </button>
            
            <div className="d-flex gap-2">
              <button 
                className="btn btn-outline-primary"
                onClick={() => window.print()}
              >
                <i className="bi bi-printer me-2"></i>
                Print
              </button>
              
              <Link 
                to={`/edit-course/${id}`}
                className="btn btn-primary"
              >
                <i className="bi bi-pencil me-2"></i>
                Edit Course
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default CourseDetails