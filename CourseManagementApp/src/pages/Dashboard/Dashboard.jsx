import React, { useState, useEffect } from 'react'
import { toast } from 'react-toastify'
import { useNavigate, Link } from 'react-router-dom'
import { getAllUsers } from '../../services/userService'
import { getAllCourses } from '../../services/courseService'
import { getAllEnrollments } from '../../services/enrollmentService'
import { getAllDepartments } from '../../services/departmentService'
import './Dashboard.css'

function Dashboard() {
  const navigate = useNavigate()
  
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalCourses: 0,
    totalEnrollments: 0,
    totalDepartments: 0
  })
  
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadDashboardData()
  }, [])

  const loadDashboardData = async () => {
    try {
      setLoading(true)
      
      const [users, courses, enrollments, departments] = await Promise.all([
        getAllUsers(),
        getAllCourses(),
        getAllEnrollments(),
        getAllDepartments()
      ])

      setStats({
        totalUsers: Array.isArray(users) ? users.length : 0,
        totalCourses: Array.isArray(courses) ? courses.length : 0,
        totalEnrollments: Array.isArray(enrollments) ? enrollments.length : 0,
        totalDepartments: Array.isArray(departments) ? departments.length : 0
      })

    } catch (error) {
      console.error('Dashboard Error:', error)
      toast.error('Failed to load dashboard data')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="dashboard-loading">
        <div className="loading-content">
          <div className="spinner-border spinner-border-lg mb-3" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <h4>Loading Dashboard...</h4>
          <p className="opacity-75">Please wait while we fetch your data</p>
        </div>
      </div>
    )
  }

  return (
    <div className="dashboard-wrapper">
      <div className="container-fluid px-4">
        
        {/* Header Section */}
        <div className="dashboard-header">
          <div>
            <h1 className="dashboard-title">
              <i className="bi bi-grid-fill me-2 dashboard-icon"></i>
              Dashboard
            </h1>
            <p className="dashboard-subtitle">
              Welcome back! Here's what's happening with your platform today.
            </p>
          </div>
          <button 
            className="dashboard-refresh-btn"
            onClick={loadDashboardData}
          >
            <i className="bi bi-arrow-clockwise me-2"></i>
            Refresh Data
          </button>
        </div>

        {/* Stats Cards */}
        <div className="stats-grid">
          {/* Users Card */}
          <div className="stat-card stat-card-primary">
            <div className="stat-card-header">
              <div className="stat-info">
                <span className="stat-label">Total Users</span>
                <h3 className="stat-value">{stats.totalUsers}</h3>
              </div>
              <div className="stat-icon">
                <i className="bi bi-people"></i>
              </div>
            </div>
            <div className="stat-card-footer">
              <Link to="/user-list" className="stat-link">
                View Users <i className="bi bi-arrow-right ms-1"></i>
              </Link>
            </div>
          </div>

          {/* Courses Card */}
          <div className="stat-card stat-card-success">
            <div className="stat-card-header">
              <div className="stat-info">
                <span className="stat-label">Total Courses</span>
                <h3 className="stat-value">{stats.totalCourses}</h3>
              </div>
              <div className="stat-icon">
                <i className="bi bi-book"></i>
              </div>
            </div>
            <div className="stat-card-footer">
              <Link to="/course-list" className="stat-link">
                View Courses <i className="bi bi-arrow-right ms-1"></i>
              </Link>
            </div>
          </div>

          {/* Enrollments Card */}
          <div className="stat-card stat-card-warning">
            <div className="stat-card-header">
              <div className="stat-info">
                <span className="stat-label">Enrollments</span>
                <h3 className="stat-value">{stats.totalEnrollments}</h3>
              </div>
              <div className="stat-icon">
                <i className="bi bi-person-check"></i>
              </div>
            </div>
            <div className="stat-card-footer">
              <Link to="/enrollment-list" className="stat-link">
                View Enrollments <i className="bi bi-arrow-right ms-1"></i>
              </Link>
            </div>
          </div>

          {/* Departments Card */}
          <div className="stat-card stat-card-info">
            <div className="stat-card-header">
              <div className="stat-info">
                <span className="stat-label">Departments</span>
                <h3 className="stat-value">{stats.totalDepartments}</h3>
              </div>
              <div className="stat-icon">
                <i className="bi bi-building"></i>
              </div>
            </div>
            <div className="stat-card-footer">
              <Link to="/department-list" className="stat-link">
                View Departments <i className="bi bi-arrow-right ms-1"></i>
              </Link>
            </div>
          </div>
        </div>

        {/* Quick Actions & System Info */}
        <div className="dashboard-grid">
          {/* Quick Actions Card */}
          <div className="action-card">
            <div className="action-card-header">
              <h6 className="action-card-title">
                <i className="bi bi-lightning-charge-fill me-2 text-warning"></i>
                Quick Actions
              </h6>
            </div>
            <div className="action-card-body">
              <button 
                className="action-btn action-btn-primary"
                onClick={() => navigate('/add-user')}
              >
                <i className="bi bi-person-plus me-2"></i>
                Add New User
              </button>
              <button 
                className="action-btn action-btn-success"
                onClick={() => navigate('/add-course')}
              >
                <i className="bi bi-plus-circle me-2"></i>
                Add New Course
              </button>
              <button 
                className="action-btn action-btn-warning"
                onClick={() => navigate('/add-enrollment')}
              >
                <i className="bi bi-person-check me-2"></i>
                New Enrollment
              </button>
              <button 
                className="action-btn action-btn-info"
                onClick={() => navigate('/add-department')}
              >
                <i className="bi bi-building-add me-2"></i>
                Add Department
              </button>
            </div>
          </div>

          {/* System Info Card */}
          <div className="info-card">
            <div className="info-card-header">
              <h6 className="info-card-title">
                <i className="bi bi-info-circle-fill me-2 text-info"></i>
                System Information
              </h6>
            </div>
            <div className="info-card-body">
              <div className="info-item">
                <span className="info-label">
                  <i className="bi bi-people me-2 text-primary"></i>
                  Users:
                </span>
                <span className="info-value">{stats.totalUsers}</span>
              </div>
              <div className="info-item">
                <span className="info-label">
                  <i className="bi bi-book me-2 text-success"></i>
                  Courses:
                </span>
                <span className="info-value">{stats.totalCourses}</span>
              </div>
              <div className="info-item">
                <span className="info-label">
                  <i className="bi bi-person-check me-2 text-warning"></i>
                  Enrollments:
                </span>
                <span className="info-value">{stats.totalEnrollments}</span>
              </div>
              <div className="info-item">
                <span className="info-label">
                  <i className="bi bi-building me-2 text-info"></i>
                  Departments:
                </span>
                <span className="info-value">{stats.totalDepartments}</span>
              </div>
            </div>
            <div className="info-card-footer">
              <i className="bi bi-clock me-1"></i>
              Last updated: {new Date().toLocaleString()}
            </div>
          </div>
        </div>

        {/* Recent Activity Placeholder */}
        <div className="activity-card">
          <div className="activity-card-header">
            <h6 className="activity-card-title">
              <i className="bi bi-activity me-2 text-primary"></i>
              Recent Activity
            </h6>
          </div>
          <div className="activity-card-body">
            <p className="text-muted text-center py-4 mb-0">
              <i className="bi bi-clock-history me-2"></i>
              Activity feed coming soon...
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard