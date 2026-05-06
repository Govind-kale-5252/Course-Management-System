import React from 'react'
import { Link } from 'react-router-dom'

function NotFound() {
  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center bg-light">
      <div className="text-center p-5">
        <h1 className="display-1 text-primary">404</h1>
        <h2 className="mb-4">Page Not Found</h2>
        <p className="lead mb-4">
          The page you are looking for doesn't exist or has been moved.
        </p>
        <div className="d-flex justify-content-center gap-3">
          <Link to="/" className="btn btn-primary">
            <i className="bi bi-house-door me-2"></i>
            Go to Home
          </Link>
          <Link to="/contact-us" className="btn btn-outline-secondary">
            <i className="bi bi-envelope me-2"></i>
            Contact Us
          </Link>
        </div>
      </div>
    </div>
  )
}

export default NotFound