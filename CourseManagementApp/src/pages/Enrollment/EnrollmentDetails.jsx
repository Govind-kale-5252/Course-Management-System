import React, { useState, useEffect } from 'react'
import { toast } from 'react-toastify'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { getEnrollmentById } from '../../services/enrollmentService'

function EnrollmentDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  
  const [enrollment, setEnrollment] = useState(null)
  const [loading, setLoading] = useState(true)

  // Load enrollment data
  useEffect(() => {
    loadEnrollmentData()
  }, [id])

  const loadEnrollmentData = async () => {
    try {
      setLoading(true)
      const enrollmentData = await getEnrollmentById(id)
      setEnrollment(enrollmentData)
      
    } catch (error) {
      console.error('Error loading enrollment:', error)
      toast.error('Failed to load enrollment details')
      navigate('/enrollments')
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
        minute: '2-digit',
        second: '2-digit'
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
          <p className="mt-2">Loading enrollment details...</p>
        </div>
      </div>
    )
  }

  if (!enrollment) {
    return (
      <div className="container mt-4">
        <div className="alert alert-danger">
          <h4>Enrollment Not Found</h4>
          <p>The requested enrollment does not exist or has been deleted.</p>
          <button className="btn btn-primary" onClick={() => navigate('/enrollments')}>
            Back to Enrollments List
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
            <i className="bi bi-person-plus text-primary me-2"></i>
            Enrollment Details
          </h2>
          <nav aria-label="breadcrumb">
            <ol className="breadcrumb">
              <li className="breadcrumb-item">
                <Link to="/enrollments">Enrollments</Link>
              </li>
              <li className="breadcrumb-item active">Enrollment #{enrollment.enrollId}</li>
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

      {/* Enrollment Details Card */}
      <div className="card shadow">
        <div className="card-header bg-primary text-white">
          <h4 className="mb-0">
            <i className="bi bi-person-plus me-2"></i>
            Enrollment Information
          </h4>
        </div>
        
        <div className="card-body">
          <div className="row">
            {/* Enrollment Details */}
            <div className="col-md-8">
              <div className="row mb-3">
                <div className="col-md-6">
                  <div className="mb-3">
                    <label className="form-label fw-bold">Enrollment ID</label>
                    <div className="input-group">
                      <span className="input-group-text">
                        <i className="bi bi-hash"></i>
                      </span>
                      <input 
                        type="text" 
                        className="form-control bg-light" 
                        value={enrollment.enrollId} 
                        readOnly 
                      />
                    </div>
                  </div>
                </div>
                
                <div className="col-md-6">
                  <div className="mb-3">
                    <label className="form-label fw-bold">Enrolled Date</label>
                    <div className="input-group">
                      <span className="input-group-text">
                        <i className="bi bi-calendar-plus"></i>
                      </span>
                      <input 
                        type="text" 
                        className="form-control bg-light" 
                        value={formatDate(enrollment.enrolledAt)} 
                        readOnly 
                      />
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Student Information Card */}
              <div className="card mb-4">
                <div className="card-header bg-info text-white">
                  <h6 className="mb-0">
                    <i className="bi bi-person me-2"></i>
                    Student Information
                  </h6>
                </div>
                <div className="card-body">
                  <div className="row">
                    <div className="col-md-6">
                      <div className="mb-3">
                        <label className="form-label fw-bold">Student ID</label>
                        <div className="input-group">
                          <span className="input-group-text">
                            <i className="bi bi-person-badge"></i>
                          </span>
                          <input 
                            type="text" 
                            className="form-control bg-light" 
                            value={enrollment.studentId} 
                            readOnly 
                          />
                        </div>
                      </div>
                    </div>
                    
                    <div className="col-md-6">
                      <div className="mb-3">
                        <label className="form-label fw-bold">Student Name</label>
                        <div className="input-group">
                          <span className="input-group-text">
                            <i className="bi bi-person"></i>
                          </span>
                          <input 
                            type="text" 
                            className="form-control bg-light" 
                            value={enrollment.studentName} 
                            readOnly 
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Course Information Card */}
              <div className="card mb-4">
                <div className="card-header bg-success text-white">
                  <h6 className="mb-0">
                    <i className="bi bi-book me-2"></i>
                    Course Information
                  </h6>
                </div>
                <div className="card-body">
                  <div className="row">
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
                            value={enrollment.courseId} 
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
                            value={enrollment.courseName || 'N/A'} 
                            readOnly 
                          />
                        </div>
                      </div>
                    </div>
                    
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
                            value={enrollment.courseName || 'N/A'} 
                            readOnly 
                          />
                        </div>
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
                        <td className="fw-bold" style={{width: '150px'}}>Enrollment ID:</td>
                        <td>{enrollment.enrollId}</td>
                      </tr>
                      <tr>
                        <td className="fw-bold">Student ID:</td>
                        <td>{enrollment.studentId}</td>
                      </tr>
                      <tr>
                        <td className="fw-bold">Course ID:</td>
                        <td>{enrollment.courseId}</td>
                      </tr>
                      <tr>
                        <td className="fw-bold">Enrolled On:</td>
                        <td>{formatDate(enrollment.enrolledAt)}</td>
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
                      to={`/student-details/${enrollment.studentId}`}
                      className="btn btn-outline-info"
                    >
                      <i className="bi bi-person me-2"></i>
                      View Student
                    </Link>
                    
                    <Link 
                      to={`/course-details/${enrollment.courseId}`}
                      className="btn btn-outline-success"
                    >
                      <i className="bi bi-book me-2"></i>
                      View Course
                    </Link>
                    
                    <button 
                      className="btn btn-outline-primary"
                      onClick={() => navigate('/add-enrollment')}
                    >
                      <i className="bi bi-plus-circle me-2"></i>
                      New Enrollment
                    </button>
                    
                    <button 
                      className="btn btn-outline-secondary"
                      onClick={() => navigate('/enrollments')}
                    >
                      <i className="bi bi-list-ul me-2"></i>
                      All Enrollments
                    </button>
                    
                    <button 
                      className="btn btn-outline-warning"
                      onClick={() => navigate(`/student-courses/${enrollment.studentId}`)}
                    >
                      <i className="bi bi-journal me-2"></i>
                      Student's Courses
                    </button>
                  </div>
                </div>
              </div>
              
              {/* Quick Information */}
              <div className="card mt-3">
                <div className="card-header">
                  <h6 className="mb-0">
                    <i className="bi bi-lightning me-2"></i>
                    Quick Information
                  </h6>
                </div>
                <div className="card-body">
                  <div className="row text-center">
                    <div className="col-12 mb-2">
                      <div className="border rounded p-2">
                        <div className="text-primary fw-bold">{enrollment.studentName}</div>
                        <small className="text-muted">Student</small>
                      </div>
                    </div>
                    <div className="col-12 mb-2">
                      <div className="border rounded p-2">
                        <div className="text-success fw-bold">{enrollment.courseName}</div>
                        <small className="text-muted">Course</small>
                      </div>
                    </div>
                    <div className="col-12">
                      <div className="border rounded p-2">
                        <div className="text-info fw-bold">{formatDate(enrollment.enrolledAt)}</div>
                        <small className="text-muted">Enrollment Date</small>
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
                to={`/student-details/${enrollment.studentId}`}
                className="btn btn-primary"
              >
                <i className="bi bi-person me-2"></i>
                View Student
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default EnrollmentDetails