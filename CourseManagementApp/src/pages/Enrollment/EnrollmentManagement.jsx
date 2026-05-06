import React, { useState, useEffect } from 'react'
import { toast } from 'react-toastify'
import { useNavigate } from 'react-router-dom'
import { 
  getEnrollmentsPaginated, 
  deleteEnrollment 
} from '../../services/enrollmentService'
import { getAllStudents } from '../../services/userService'
import { getAllCourses } from '../../services/courseService'

function EnrollmentManagement() {
  const navigate = useNavigate()
  
  const [enrollments, setEnrollments] = useState([])
  const [students, setStudents] = useState([])
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [filterStudent, setFilterStudent] = useState('')
  const [filterCourse, setFilterCourse] = useState('')
  const [filterDate, setFilterDate] = useState('')
  const [showAdvancedSearch, setShowAdvancedSearch] = useState(false)
  const [selectedEnrollment, setSelectedEnrollment] = useState(null)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [actionLoading, setActionLoading] = useState(false)
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(0)
  const [pageSize, setPageSize] = useState(10)
  const [totalPages, setTotalPages] = useState(0)
  const [totalElements, setTotalElements] = useState(0)
  const [sortConfig, setSortConfig] = useState({ key: 'enrolledAt', direction: 'DESC' })

  // Load enrollments with pagination
  const loadEnrollments = async (page = currentPage, size = pageSize, sortKey = sortConfig.key, sortDir = sortConfig.direction) => {
    setLoading(true)
    try {
      const result = await getEnrollmentsPaginated(page, size, sortKey, sortDir)
      setEnrollments(result.content || [])
      setTotalPages(result.totalPages || 0)
      setTotalElements(result.totalElements || 0)
      setCurrentPage(result.pageNumber || page)
    } catch (error) {
      console.error('Error loading enrollments:', error)
      toast.error('Failed to load enrollments')
      setEnrollments([])
      setTotalPages(0)
      setTotalElements(0)
    } finally {
      setLoading(false)
    }
  }

  // Load students and courses
  const loadStudentsAndCourses = async () => {
    try {
      const [studentsData, coursesData] = await Promise.all([
        getAllStudents(),
        getAllCourses()
      ])
      setStudents(Array.isArray(studentsData) ? studentsData : [])
      setCourses(Array.isArray(coursesData) ? coursesData : [])
    } catch (error) {
      console.error('Error loading students/courses:', error)
      toast.error('Failed to load students and courses')
    }
  }

  // Load all data on component mount
  useEffect(() => {
    loadStudentsAndCourses()
    loadEnrollments(0, pageSize, sortConfig.key, sortConfig.direction)
  }, [pageSize, sortConfig.key, sortConfig.direction])

  const handleSort = (key) => {
    let direction = 'ASC'
    if (sortConfig.key === key && sortConfig.direction === 'ASC') direction = 'DESC'
    setSortConfig({ key, direction })
  }

  const handleSearch = async () => {
    if (!searchQuery.trim() && !filterStudent && !filterCourse && !filterDate) {
      loadEnrollments(0, pageSize, sortConfig.key, sortConfig.direction)
      return
    }

    setLoading(true)
    try {
      const allEnrollments = await getEnrollmentsPaginated(0, 1000, 'enrolledAt', 'DESC')
      let filtered = allEnrollments.content || []
      
      if (searchQuery.trim()) {
        const term = searchQuery.toLowerCase()
        filtered = filtered.filter(enrollment => 
          enrollment.studentName?.toLowerCase().includes(term) ||
          enrollment.courseName?.toLowerCase().includes(term) ||
          enrollment.enrollId?.toString().includes(term)
        )
      }
      
      if (filterStudent) {
        filtered = filtered.filter(enrollment => 
          enrollment.studentId?.toString() === filterStudent
        )
      }
      
      if (filterCourse) {
        filtered = filtered.filter(enrollment => 
          enrollment.courseId?.toString() === filterCourse
        )
      }
      
      if (filterDate) {
        const filterDateObj = new Date(filterDate).toDateString()
        filtered = filtered.filter(enrollment => 
          enrollment.enrolledAt && new Date(enrollment.enrolledAt).toDateString() === filterDateObj
        )
      }
      
      setEnrollments(filtered.slice(0, pageSize))
      setTotalPages(Math.ceil(filtered.length / pageSize))
      setTotalElements(filtered.length)
      setCurrentPage(0)
      
      if (filtered.length === 0) toast.info('No enrollments found matching your criteria')
    } catch (error) {
      console.error('Search error:', error)
      toast.error('Search failed')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async () => {
    if (!selectedEnrollment) return
    setActionLoading(true)
    try {
      await deleteEnrollment(selectedEnrollment.enrollId)
      toast.success('✅ Enrollment deleted successfully!')
      setShowDeleteConfirm(false)
      setSelectedEnrollment(null)
      if (enrollments.length === 1 && currentPage > 0) {
        loadEnrollments(currentPage - 1, pageSize, sortConfig.key, sortConfig.direction)
      } else {
        loadEnrollments(currentPage, pageSize, sortConfig.key, sortConfig.direction)
      }
    } catch (error) {
      toast.error(error.message || 'Error deleting enrollment')
    } finally {
      setActionLoading(false)
    }
  }

  const handleReset = () => {
    setSearchQuery('')
    setFilterStudent('')
    setFilterCourse('')
    setFilterDate('')
    setShowAdvancedSearch(false)
    loadEnrollments(0, pageSize, sortConfig.key, sortConfig.direction)
  }

  const clearDateFilter = () => setFilterDate('')

  const goToPage = (page) => {
    if (page >= 0 && page < totalPages) loadEnrollments(page, pageSize, sortConfig.key, sortConfig.direction)
  }

  const nextPage = () => {
    if (currentPage < totalPages - 1) loadEnrollments(currentPage + 1, pageSize, sortConfig.key, sortConfig.direction)
  }

  const prevPage = () => {
    if (currentPage > 0) loadEnrollments(currentPage - 1, pageSize, sortConfig.key, sortConfig.direction)
  }

  const firstPage = () => {
    if (currentPage !== 0) loadEnrollments(0, pageSize, sortConfig.key, sortConfig.direction)
  }

  const lastPage = () => {
    if (currentPage !== totalPages - 1) loadEnrollments(totalPages - 1, pageSize, sortConfig.key, sortConfig.direction)
  }

  const handlePageSizeChange = (e) => {
    setPageSize(parseInt(e.target.value))
  }

  const getPageNumbers = () => {
    const pageNumbers = []
    const maxPagesToShow = 5
    if (totalPages <= maxPagesToShow) {
      for (let i = 0; i < totalPages; i++) pageNumbers.push(i)
    } else {
      if (currentPage <= 2) {
        for (let i = 0; i <= 3; i++) pageNumbers.push(i)
        pageNumbers.push('...')
        pageNumbers.push(totalPages - 1)
      } else if (currentPage >= totalPages - 3) {
        pageNumbers.push(0)
        pageNumbers.push('...')
        for (let i = totalPages - 4; i < totalPages; i++) pageNumbers.push(i)
      } else {
        pageNumbers.push(0)
        pageNumbers.push('...')
        for (let i = currentPage - 1; i <= currentPage + 1; i++) pageNumbers.push(i)
        pageNumbers.push('...')
        pageNumbers.push(totalPages - 1)
      }
    }
    return pageNumbers
  }

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A'
    try {
      const date = new Date(dateString)
      if (isNaN(date.getTime())) return 'N/A'
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      })
    } catch {
      return 'N/A'
    }
  }

  const getSortIcon = (key) => {
    if (sortConfig.key !== key) return 'bi-filter'
    return sortConfig.direction === 'ASC' ? 'bi-sort-up' : 'bi-sort-down'
  }

  const exportToCSV = async () => {
    try {
      const allEnrollments = await getEnrollmentsPaginated(0, 1000, 'enrolledAt', 'DESC')
      const data = allEnrollments.content || []
      const headers = ['Enrollment ID', 'Student ID', 'Student Name', 'Course ID', 'Course Name', 'Enrolled At']
      const csvData = data.map(enrollment => [
        enrollment.enrollId,
        enrollment.studentId,
        enrollment.studentName,
        enrollment.courseId,
        enrollment.courseName,
        formatDate(enrollment.enrolledAt)
      ])
      const csvContent = [headers.join(','), ...csvData.map(row => row.join(','))].join('\n')
      const blob = new Blob([csvContent], { type: 'text/csv' })
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `enrollments_${new Date().toISOString().split('T')[0]}.csv`
      a.click()
      window.URL.revokeObjectURL(url)
      toast.success('Data exported successfully!')
    } catch (error) {
      toast.error('Failed to export data')
    }
  }

  if (loading && enrollments.length === 0 && totalElements === 0) {
    return (
      <div className="container mt-4">
        <div className="text-center">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-2">Loading enrollments...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="container-fluid mt-4">
      {showDeleteConfirm && selectedEnrollment && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header bg-danger text-white">
                <h5 className="modal-title"><i className="bi bi-exclamation-triangle me-2"></i>Confirm Unenroll</h5>
                <button type="button" className="btn-close btn-close-white" onClick={() => setShowDeleteConfirm(false)} disabled={actionLoading}></button>
              </div>
              <div className="modal-body">
                <p>Are you sure you want to unenroll <strong>"{selectedEnrollment.studentName}"</strong> from <strong>"{selectedEnrollment.courseName}"</strong>?</p>
                <div className="alert alert-warning">
                  <small><i className="bi bi-info-circle me-1"></i>Enrollment ID: {selectedEnrollment.enrollId}</small>
                </div>
                <p className="text-danger"><i className="bi bi-exclamation-circle me-1"></i>This action cannot be undone.</p>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowDeleteConfirm(false)} disabled={actionLoading}>Cancel</button>
                <button type="button" className="btn btn-danger" onClick={handleDelete} disabled={actionLoading}>
                  {actionLoading ? <><span className="spinner-border spinner-border-sm me-2"></span>Deleting...</> : <><i className="bi bi-trash me-2"></i>Unenroll Student</>}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2>Enrollment Management</h2>
          <p className="text-muted mb-0">Total Enrollments: {totalElements}</p>
        </div>
        <div>
          <button className="btn btn-primary me-2" onClick={() => navigate('/dashboard')}>
            <i className="bi bi-list-ul me-2"></i>Dashboard
          </button>
          <button className="btn btn-primary me-2" onClick={() => navigate('/enrollment-list')}>
            <i className="bi bi-list-ul me-2"></i>Enrollment List
          </button>
          <button className="btn btn-primary me-2" onClick={() => navigate('/add-enrollment')}>
            <i className="bi bi-plus-circle me-2"></i>New Enrollment
          </button>
          <button className="btn btn-outline-secondary" onClick={exportToCSV}>
            <i className="bi bi-download me-2"></i>Export CSV
          </button>
        </div>
      </div>

      <div className="card mb-4 shadow">
        <div className="card-body">
          <div className="row mb-3">
            <div className="col-md-5">
              <div className="input-group">
                <span className="input-group-text"><i className="bi bi-search"></i></span>
                <input type="text" className="form-control" placeholder="Search enrollments..." 
                  value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} 
                  onKeyPress={(e) => e.key === 'Enter' && handleSearch()} />
                <button className="btn btn-primary" onClick={handleSearch} disabled={loading}>
                  <i className="bi bi-search me-2"></i>Search
                </button>
              </div>
            </div>
            <div className="col-md-7">
              <div className="d-flex justify-content-end gap-2">
                <button className="btn btn-outline-secondary" onClick={handleReset} disabled={loading}>
                  <i className="bi bi-arrow-clockwise me-2"></i>Reset
                </button>
                <button className="btn btn-outline-info" onClick={() => setShowAdvancedSearch(!showAdvancedSearch)}>
                  <i className="bi bi-filter me-2"></i>{showAdvancedSearch ? 'Hide Filters' : 'Advanced Filters'}
                </button>
                <select className="form-select w-auto" value={pageSize} onChange={handlePageSizeChange} disabled={loading}>
                  <option value="5">5 per page</option>
                  <option value="10">10 per page</option>
                  <option value="20">20 per page</option>
                  <option value="50">50 per page</option>
                  <option value="100">100 per page</option>
                  <option value="200">200 per page</option>
                  <option value="500">500 per page</option>
                  <option value="1000">1000 per page</option>
                </select>
              </div>
            </div>
          </div>

          {showAdvancedSearch && (
            <div className="row mt-3">
              <div className="col-md-3">
                <label className="form-label">Student</label>
                <select className="form-select" value={filterStudent} onChange={(e) => setFilterStudent(e.target.value)}>
                  <option value="">All Students</option>
                  {students.map(student => (
                    <option key={student.userId} value={student.userId}>
                      {student.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="col-md-3">
                <label className="form-label">Course</label>
                <select className="form-select" value={filterCourse} onChange={(e) => setFilterCourse(e.target.value)}>
                  <option value="">All Courses</option>
                  {courses.map(course => (
                    <option key={course.courseId} value={course.courseId}>
                      {course.code} - {course.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="col-md-3">
                <label className="form-label">Enrollment Date</label>
                <div className="input-group">
                  <span className="input-group-text"><i className="bi bi-calendar"></i></span>
                  <input type="date" className="form-control" value={filterDate} onChange={(e) => setFilterDate(e.target.value)} />
                  {filterDate && (
                    <button className="btn btn-outline-secondary" type="button" onClick={clearDateFilter}>
                      <i className="bi bi-x"></i>
                    </button>
                  )}
                </div>
              </div>
              <div className="col-md-3 d-flex align-items-end">
                <button className="btn btn-outline-primary w-100" onClick={handleSearch} disabled={loading}>
                  <i className="bi bi-funnel me-2"></i>Apply Filters
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="row mb-4">
        <div className="col-md-3">
          <div className="card bg-primary text-white">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center">
                <div><h6>Total Enrollments</h6><h3>{totalElements}</h3></div>
                <i className="bi bi-person-plus fs-1 opacity-50"></i>
              </div>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card bg-success text-white">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center">
                <div><h6>Unique Students</h6><h3>{new Set(enrollments.map(e => e.studentId)).size}</h3></div>
                <i className="bi bi-people fs-1 opacity-50"></i>
              </div>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card bg-info text-white">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center">
                <div><h6>Courses Enrolled</h6><h3>{new Set(enrollments.map(e => e.courseId)).size}</h3></div>
                <i className="bi bi-book fs-1 opacity-50"></i>
              </div>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card bg-warning text-white">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center">
                <div><h6>Today's</h6><h3>{enrollments.filter(e => new Date(e.enrolledAt).toDateString() === new Date().toDateString()).length}</h3></div>
                <i className="bi bi-calendar-day fs-1 opacity-50"></i>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="card shadow">
        <div className="card-body">
          <div className="table-responsive">
            <table className="table table-hover">
              <thead>
                <tr>
                  <th style={{ width: '80px' }}>ID</th>
                  <th style={{ width: '200px' }}>Student</th>
                  <th style={{ width: '250px' }}>Course</th>
                  <th style={{ cursor: 'pointer', width: '200px' }} onClick={() => handleSort('enrolledAt')}>
                    Enrolled <i className={`bi ${getSortIcon('enrolledAt')} ms-1`}></i>
                  </th>
                  <th style={{ width: '250px' }} className="text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {enrollments.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="text-center py-4">
                      <div className="text-muted">
                        <i className="bi bi-person-plus fs-1 mb-3 d-block"></i>
                        No enrollments found
                      </div>
                      {(searchQuery || filterStudent || filterCourse || filterDate) && (
                        <button className="btn btn-outline-primary mt-2" onClick={handleReset}>
                          <i className="bi bi-eraser me-2"></i>Clear Filters
                        </button>
                      )}
                    </td>
                  </tr>
                ) : (
                  enrollments.map(enrollment => (
                    <tr key={enrollment.enrollId}>
                      <td><span className="badge bg-secondary">#{enrollment.enrollId}</span></td>
                      <td>
                        <div className="d-flex align-items-center">
                          <div className="bg-info bg-opacity-10 text-info rounded-circle d-flex align-items-center justify-content-center me-3" 
                               style={{width: '40px', height: '40px'}}>
                            <i className="bi bi-person"></i>
                          </div>
                          <div>
                            <strong>{enrollment.studentName}</strong>
                            <div className="text-muted small">ID: {enrollment.studentId}</div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <div className="d-flex align-items-center">
                          <div className="bg-success bg-opacity-10 text-success rounded-circle d-flex align-items-center justify-content-center me-3" 
                               style={{width: '40px', height: '40px'}}>
                            <i className="bi bi-book"></i>
                          </div>
                          <div>
                            <strong>{enrollment.courseName}</strong>
                            <div className="text-muted small">ID: {enrollment.courseId}</div>
                          </div>
                        </div>
                      </td>
                      <td><small>{formatDate(enrollment.enrolledAt)}</small></td>
                      <td>
                        <div className="d-flex justify-content-center gap-2">
                          <button className="btn btn-sm btn-outline-info" onClick={() => navigate(`/enrollment-details/${enrollment.enrollId}`)}>
                            <i className="bi bi-eye"></i> View
                          </button>
                          <button className="btn btn-sm btn-outline-primary" onClick={() => navigate(`/user-details/${enrollment.studentId}`)}>
                            <i className="bi bi-person"></i> Student
                          </button>
                          <button className="btn btn-sm btn-outline-danger" onClick={() => { setSelectedEnrollment(enrollment); setShowDeleteConfirm(true); }}>
                            <i className="bi bi-trash"></i> Remove
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {totalPages > 0 && (
            <div className="d-flex flex-wrap justify-content-between align-items-center mt-4">
              <div className="d-flex align-items-center gap-2">
                <small className="text-muted">
                  Showing {currentPage * pageSize + 1}-{Math.min((currentPage + 1) * pageSize, totalElements)} of {totalElements} enrollments
                </small>
                {(searchQuery || filterStudent || filterCourse || filterDate) && <span className="badge bg-info">Filtered</span>}
              </div>
              
              <nav>
                <ul className="pagination pagination-sm mb-0">
                    <button className="btn btn-secondary" onClick={() => navigate(-1)} disabled={loading}>Back</button>
                </ul>
              </nav>
            </div>
          )}
        </div>
        
        <div className="card-footer">
          <div className="d-flex justify-content-between align-items-center">
              
          </div>
        </div>
      </div>
    </div>
  )
}

export default EnrollmentManagement