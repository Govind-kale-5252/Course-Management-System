import React, { useState, useEffect } from 'react'
import { toast } from 'react-toastify'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { getDepartmentById } from '../../services/departmentService'

function DepartmentDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  
  const [department, setDepartment] = useState(null)
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({
    totalCourses: 0,
    totalTeachers: 0,
    totalStudents: 0
  })

  // Load department data
  useEffect(() => {
    loadDepartmentData()
  }, [id])

  const loadDepartmentData = async () => {
    try {
      setLoading(true)
      const deptData = await getDepartmentById(id)
      setDepartment(deptData)
      
      // Here you can load additional stats if your API provides them
      // For now, using placeholder values
      setStats({
        totalCourses: deptData.courseCount || 0,
        totalTeachers: deptData.teacherCount || 0,
        totalStudents: deptData.studentCount || 0
      })
      
    } catch (error) {
      console.error('Error loading department:', error)
      toast.error('Failed to load department details')
      navigate('/departments')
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
          <p className="mt-2">Loading department details...</p>
        </div>
      </div>
    )
  }

  if (!department) {
    return (
      <div className="container mt-4">
        <div className="alert alert-danger">
          <h4>Department Not Found</h4>
          <p>The requested department does not exist or has been deleted.</p>
          <button className="btn btn-primary" onClick={() => navigate('/departments')}>
            Back to Departments List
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
            <i className="bi bi-building text-primary me-2"></i>
            Department Details
          </h2>
          <nav aria-label="breadcrumb">
            <ol className="breadcrumb">
              <li className="breadcrumb-item">
                <Link to="/departments">Departments</Link>
              </li>
              <li className="breadcrumb-item active">{department.deptName}</li>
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

      {/* Department Details Card */}
      <div className="card shadow">
        <div className="card-header bg-primary text-white">
          <h4 className="mb-0">
            <i className="bi bi-building me-2"></i>
            Department Information
          </h4>
        </div>
        
        <div className="card-body">
          <div className="row">
            {/* Department Details */}
            <div className="col-md-8">
              <div className="row mb-3">
                <div className="col-md-6">
                  <div className="mb-3">
                    <label className="form-label fw-bold">Department ID</label>
                    <div className="input-group">
                      <span className="input-group-text">
                        <i className="bi bi-hash"></i>
                      </span>
                      <input 
                        type="text" 
                        className="form-control bg-light" 
                        value={department.deptId} 
                        readOnly 
                      />
                    </div>
                  </div>
                </div>
                
                <div className="col-md-6">
                  <div className="mb-3">
                    <label className="form-label fw-bold">Department Name</label>
                    <div className="input-group">
                      <span className="input-group-text">
                        <i className="bi bi-building"></i>
                      </span>
                      <input 
                        type="text" 
                        className="form-control bg-light" 
                        value={department.deptName} 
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
                        value={formatDate(department.createdAt)} 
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
                    Department Statistics
                  </h6>
                </div>
                <div className="card-body">
                  <div className="row text-center">
                    <div className="col-md-4 mb-3">
                      <div className="border rounded p-3 bg-info bg-opacity-10">
                        <div className="text-info fw-bold fs-3">{stats.totalCourses}</div>
                        <small className="text-muted">Total Courses</small>
                      </div>
                    </div>
                    <div className="col-md-4 mb-3">
                      <div className="border rounded p-3 bg-warning bg-opacity-10">
                        <div className="text-warning fw-bold fs-3">{stats.totalTeachers}</div>
                        <small className="text-muted">Teachers</small>
                      </div>
                    </div>
                    <div className="col-md-4 mb-3">
                      <div className="border rounded p-3 bg-success bg-opacity-10">
                        <div className="text-success fw-bold fs-3">{stats.totalStudents}</div>
                        <small className="text-muted">Students</small>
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
                        <td>{department.deptId}</td>
                      </tr>
                      <tr>
                        <td className="fw-bold">Created On:</td>
                        <td>{formatDate(department.createdAt)}</td>
                      </tr>
                      <tr>
                        <td className="fw-bold">Last Modified:</td>
                        <td>{formatDate(department.createdAt)}</td>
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
                      to={`/edit-department/${id}`}
                      className="btn btn-warning"
                    >
                      <i className="bi bi-pencil me-2"></i>
                      Edit Department
                    </Link>
                    
                    <button 
                      className="btn btn-outline-primary"
                      onClick={() => navigate(`/department-courses/${id}`)}
                    >
                      <i className="bi bi-book me-2"></i>
                      View Courses
                    </button>
                    
                    <button 
                      className="btn btn-outline-info"
                      onClick={() => navigate(`/department-teachers/${id}`)}
                    >
                      <i className="bi bi-people me-2"></i>
                      View Teachers
                    </button>
                    
                    <button 
                      className="btn btn-outline-success"
                      onClick={() => navigate('/add-department')}
                    >
                      <i className="bi bi-plus-circle me-2"></i>
                      Add New Department
                    </button>
                    
                    <button 
                      className="btn btn-outline-secondary"
                      onClick={() => navigate('/departments')}
                    >
                      <i className="bi bi-list-ul me-2"></i>
                      View All Departments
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
                        <div className="text-primary fw-bold">{stats.totalCourses}</div>
                        <small className="text-muted">Courses</small>
                      </div>
                    </div>
                    <div className="col-6 mb-2">
                      <div className="border rounded p-2">
                        <div className="text-success fw-bold">{stats.totalTeachers}</div>
                        <small className="text-muted">Teachers</small>
                      </div>
                    </div>
                    <div className="col-6">
                      <div className="border rounded p-2">
                        <div className="text-info fw-bold">{stats.totalStudents}</div>
                        <small className="text-muted">Students</small>
                      </div>
                    </div>
                    <div className="col-6">
                      <div className="border rounded p-2">
                        <div className="text-warning fw-bold">0</div>
                        <small className="text-muted">Pending</small>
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
                to={`/edit-department/${id}`}
                className="btn btn-primary"
              >
                <i className="bi bi-pencil me-2"></i>
                Edit Department
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default DepartmentDetails