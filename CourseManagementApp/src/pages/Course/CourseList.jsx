import React, { useState, useEffect } from 'react'
import { toast } from 'react-toastify'
import { useNavigate } from 'react-router-dom'
import { getCoursesPaginated, deleteCourse } from '../../services/courseService'

function CourseList() {
  const navigate = useNavigate()
  
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCourse, setSelectedCourse] = useState(null)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [actionLoading, setActionLoading] = useState(false)
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(0)
  const [pageSize, setPageSize] = useState(10)
  const [totalPages, setTotalPages] = useState(0)
  const [totalElements, setTotalElements] = useState(0)
  const [sortConfig, setSortConfig] = useState({ key: 'code', direction: 'ASC' })

  // Load courses with pagination
  const loadCourses = async (page = currentPage, size = pageSize, sortKey = sortConfig.key, sortDir = sortConfig.direction) => {
    setLoading(true)
    try {
      const result = await getCoursesPaginated(page, size, sortKey, sortDir)
      setCourses(result.content || [])
      setTotalPages(result.totalPages || 0)
      setTotalElements(result.totalElements || 0)
      setCurrentPage(result.pageNumber || page)
    } catch (error) {
      console.error('Error loading courses:', error)
      toast.error('Failed to load courses')
      setCourses([])
      setTotalPages(0)
      setTotalElements(0)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadCourses(0, pageSize, sortConfig.key, sortConfig.direction)
  }, [pageSize, sortConfig.key, sortConfig.direction])

  // Handle delete course
  const handleDelete = async () => {
    if (!selectedCourse) return
    setActionLoading(true)
    try {
      await deleteCourse(selectedCourse.courseId)
      toast.success('✅ Course deleted successfully!')
      setShowDeleteConfirm(false)
      setSelectedCourse(null)
      if (courses.length === 1 && currentPage > 0) {
        loadCourses(currentPage - 1, pageSize, sortConfig.key, sortConfig.direction)
      } else {
        loadCourses(currentPage, pageSize, sortConfig.key, sortConfig.direction)
      }
    } catch (error) {
      toast.error(error.message || 'Error deleting course')
    } finally {
      setActionLoading(false)
    }
  }

  // Handle sort
  const handleSort = (key) => {
    let direction = 'ASC'
    if (sortConfig.key === key && sortConfig.direction === 'ASC') direction = 'DESC'
    setSortConfig({ key, direction })
  }

  // Handle search
  const handleSearch = async () => {
    if (!searchTerm.trim()) {
      loadCourses(0, pageSize, sortConfig.key, sortConfig.direction)
      return
    }
    setLoading(true)
    try {
      const filtered = courses.filter(course => 
        course.code?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        course.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        course.teacherName?.toLowerCase().includes(searchTerm.toLowerCase())
      )
      setCourses(filtered)
      setTotalPages(1)
      setTotalElements(filtered.length)
      setCurrentPage(0)
    } catch (error) {
      console.error('Error searching courses:', error)
      toast.error('Failed to search courses')
    } finally {
      setLoading(false)
    }
  }

  const clearSearch = () => {
    setSearchTerm('')
    loadCourses(0, pageSize, sortConfig.key, sortConfig.direction)
  }

  // Pagination handlers
  const goToPage = (page) => {
    if (page >= 0 && page < totalPages) loadCourses(page, pageSize, sortConfig.key, sortConfig.direction)
  }

  const nextPage = () => {
    if (currentPage < totalPages - 1) loadCourses(currentPage + 1, pageSize, sortConfig.key, sortConfig.direction)
  }

  const prevPage = () => {
    if (currentPage > 0) loadCourses(currentPage - 1, pageSize, sortConfig.key, sortConfig.direction)
  }

  const firstPage = () => {
    if (currentPage !== 0) loadCourses(0, pageSize, sortConfig.key, sortConfig.direction)
  }

  const lastPage = () => {
    if (currentPage !== totalPages - 1) loadCourses(totalPages - 1, pageSize, sortConfig.key, sortConfig.direction)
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
        day: 'numeric'
      })
    } catch {
      return 'N/A'
    }
  }

  const getSortIcon = (key) => {
    if (sortConfig.key !== key) return 'bi-filter'
    return sortConfig.direction === 'ASC' ? 'bi-sort-up' : 'bi-sort-down'
  }

  if (loading && courses.length === 0) {
    return (
      <div className="container mt-4">
        <div className="text-center">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-2">Loading courses...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="container mt-4">
      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && selectedCourse && (
        <div className="modal fade show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header bg-danger text-white">
                <h5 className="modal-title">
                  <i className="bi bi-exclamation-triangle me-2"></i>Confirm Delete
                </h5>
                <button type="button" className="btn-close btn-close-white" onClick={() => setShowDeleteConfirm(false)} disabled={actionLoading}></button>
              </div>
              <div className="modal-body">
                <p>Are you sure you want to delete course <strong>"{selectedCourse.code} - {selectedCourse.name}"</strong>?</p>
                <div className="alert alert-warning">
                  <small><i className="bi bi-info-circle me-1"></i>Course ID: {selectedCourse.courseId}</small>
                </div>
                <p className="text-danger"><i className="bi bi-exclamation-circle me-1"></i>This action cannot be undone.</p>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowDeleteConfirm(false)} disabled={actionLoading}>Cancel</button>
                <button type="button" className="btn btn-danger" onClick={handleDelete} disabled={actionLoading}>
                  {actionLoading ? <><span className="spinner-border spinner-border-sm me-2"></span>Deleting...</> : <><i className="bi bi-trash me-2"></i>Delete Course</>}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="card shadow">
        <div className="card-header bg-primary text-white d-flex justify-content-between align-items-center">
          <div>
            <h4 className="mb-0"><i className="bi bi-book me-2"></i>Courses List</h4>
            <small>Total: {totalElements} courses</small>
          </div>
          <div className="d-flex gap-2">
            <button className="btn btn-light btn-sm" onClick={() => navigate('/add-course')}>
              <i className="bi bi-plus-circle me-1"></i>Add Course
            </button>
            <button className="btn btn-light btn-sm" onClick={() => navigate('/course-management')}>
              <i className="bi bi-gear me-1"></i>Management
            </button>
          </div>
        </div>
        
        <div className="card-body">
          <div className="row mb-4">
            <div className="col-md-8">
              <div className="input-group">
                <span className="input-group-text"><i className="bi bi-search"></i></span>
                <input type="text" className="form-control" placeholder="Search courses by code, name, or teacher..." 
                  value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} 
                  onKeyPress={(e) => e.key === 'Enter' && handleSearch()} disabled={loading} />
                {searchTerm && (
                  <button className="btn btn-outline-secondary" onClick={clearSearch} disabled={loading}>
                    <i className="bi bi-x"></i>
                  </button>
                )}
                <button className="btn btn-primary" onClick={handleSearch} disabled={loading}>Search</button>
              </div>
            </div>
            <div className="col-md-4">
              <div className="d-flex justify-content-end gap-2">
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
                <button className="btn btn-sm btn-outline-primary" onClick={() => loadCourses(0, pageSize, sortConfig.key, sortConfig.direction)} disabled={loading} title="Refresh">
                  <i className="bi bi-arrow-clockwise"></i>Refresh</button>
              </div>
            </div>
          </div>

          <div className="table-responsive">
            <table className="table table-hover table-striped">
              <thead className="table-light">
                <tr>
                  <th style={{ width: '80px' }}>#</th>
                  <th style={{ cursor: 'pointer', width: '150px' }} onClick={() => handleSort('code')}>
                    Code <i className={`bi ${getSortIcon('code')} ms-1`}></i>
                  </th>
                  <th style={{ cursor: 'pointer', width: '250px' }} onClick={() => handleSort('name')}>
                    Course Name <i className={`bi ${getSortIcon('name')} ms-1`}></i>
                  </th>
                  <th style={{ width: '200px' }}>Teacher</th>
                  <th style={{ width: '150px' }}>Department</th>
                  <th style={{ width: '250px' }} className="text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {courses.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="text-center py-5">
                      <div className="text-muted">
                        <i className="bi bi-book fs-1 mb-3 d-block"></i>
                        {searchTerm ? 'No courses found matching your search' : 'No courses available'}
                      </div>
                      {searchTerm && (
                        <button className="btn btn-outline-primary mt-2" onClick={clearSearch}>
                          <i className="bi bi-eraser me-1"></i>Clear Search
                        </button>
                      )}
                    </td>
                  </tr>
                ) : (
                  courses.map((course, index) => (
                    <tr key={course.courseId} className="align-middle">
                      <td className="text-muted">{currentPage * pageSize + index + 1}</td>
                      <td>
                        <strong className="d-block">{course.code || 'N/A'}</strong>
                        <small className="text-muted">ID: {course.courseId}</small>
                      </td>
                      <td>
                        <div className="d-flex align-items-center">
                          <div className="rounded-circle bg-primary bg-opacity-10 d-flex align-items-center justify-content-center me-3" 
                               style={{width: '40px', height: '40px'}}>
                            <i className="bi bi-book text-primary"></i>
                          </div>
                          <div>
                            <strong className="d-block">{course.name || 'N/A'}</strong>
                            <small className="text-muted">Created: {formatDate(course.createdAt)}</small>
                          </div>
                        </div>
                      </td>
                      <td>
                        <div>
                          <div className="fw-semibold">{course.teacherName || 'N/A'}</div>
                          <small className="text-muted">Teacher</small>
                        </div>
                      </td>
                      <td>
                        <span className="badge bg-info">{course.departmentName || 'N/A'}</span>
                      </td>
                      <td>
                        <div className="d-flex justify-content-center gap-2">
                          <button className="btn btn-sm btn-info d-flex align-items-center" 
                            onClick={() => navigate(`/course-details/${course.courseId}`)} title="View Course Details" disabled={loading}>
                            <i className="bi bi-eye me-1"></i>View
                          </button>
                          <button className="btn btn-sm btn-warning d-flex align-items-center" 
                            onClick={() => navigate(`/edit-course/${course.courseId}`)} title="Edit Course" disabled={loading}>
                            <i className="bi bi-pencil me-1"></i>Edit
                          </button>
                          <button className="btn btn-sm btn-danger d-flex align-items-center" 
                            onClick={() => { setSelectedCourse(course); setShowDeleteConfirm(true); }} title="Delete Course" disabled={loading}>
                            <i className="bi bi-trash me-1"></i>Delete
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
                  Showing {currentPage * pageSize + 1}-{Math.min((currentPage + 1) * pageSize, totalElements)} of {totalElements} courses
                </small>
                {searchTerm && <span className="badge bg-info">Filtered</span>}
              </div>
              
              <nav>
                <ul className="pagination pagination-sm mb-0">
                  <button className="btn btn-secondary" onClick={() => navigate(-1)} disabled={loading}>Back</button>
                </ul>
              </nav>
            </div>
          )}
        </div>
        
        <div className="card-footer bg-light">
          <div className="d-flex justify-content-between align-items-center">
          </div>
        </div>
      </div>
    </div>
  )
}

export default CourseList