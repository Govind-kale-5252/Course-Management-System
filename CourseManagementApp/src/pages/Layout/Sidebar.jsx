import React from 'react'
import { Link } from 'react-router-dom'

function Sidebar() {
  return (
    <div className="sidebar bg-primary text-white d-flex flex-column" style={{width: '250px', minHeight: '100vh'}}>
      
      {/* Top Section - Add Entities */}
      <div className="p-3 flex-grow-1">
        <h6 className="text-center mb-3 border-bottom pb-2">Add Entities</h6>
        
        <div className="d-flex flex-column gap-2">
          {/* All entities as buttons - FIXED BUTTON HEIGHT */}
          <Link to="/role-management" className="text-decoration-none">
            <button className="btn btn-light w-100 text-start py-2">Role Management</button>
          </Link>

          <Link to="/department-management" className="text-decoration-none">
            <button className="btn btn-light w-100 text-start py-2">Dept Management</button>
          </Link>

          <Link to="/user-management" className="text-decoration-none">
            <button className="btn btn-light w-100 text-start py-2">User Management</button>
          </Link>

          <Link to="/course-management" className="text-decoration-none">
            <button className="btn btn-light w-100 text-start py-2">Course Management</button>
          </Link>

          <Link to="/enrollment-management" className="text-decoration-none">
            <button className="btn btn-light w-100 text-start py-2">Enroll Management</button>
          </Link>
        </div>
      </div>
      
      {/* Bottom Section - About & Contact Links side by side horizontally */}
      <div className="p-3 border-top border-secondary">
        <div className="d-flex justify-content-center align-items-center gap-3">
          <Link to="/about-us" className="text-white text-decoration-none hover-link">
            About
          </Link>
          <span className="text-white-50" style={{fontSize: '40px'}}>|</span>
          <Link to="/contact-us" className="text-white text-decoration-none hover-link">
            Contact
          </Link>
        </div>
        
        {/* Optional: Copyright or version info */}
        <div className="text-center text-white-50 small mt-2">
          © 2026 SMS v1.0
        </div>
      </div>
      
    </div>
  )
}

export default Sidebar