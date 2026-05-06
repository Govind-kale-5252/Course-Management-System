import { Link, useNavigate } from 'react-router-dom'

function Header({ isLoggedIn, onLogout, user }) {
  const navigate = useNavigate();
  
  const handleLogoutClick = () => {
    if (onLogout) {
      onLogout();
      navigate('/');
    }  
  }

  return (
    <header className="header bg-primary text-white shadow fixed-top">
      <div className="container-fluid d-flex justify-content-between align-items-center py-2">
  
        <div className="d-flex align-items-center">
          <Link to="/dashboard" className="text-white text-decoration-none">
            <h2 className="mb-0 fw-bold">Student Management System</h2>
          </Link>
        </div>
        
    
        <div className="d-flex align-items-center gap-3">
          {isLoggedIn && user && (
            <div className="user-info d-none d-md-block">
                {user.name}
              <span className="badge bg-light text-dark">
                {user.roleName}
              </span>
            </div>
          )}
          
          {isLoggedIn ? (
            <button 
              className="btn btn-sm btn-outline-light"
              onClick={handleLogoutClick}
              title="Logout"
            >Logout</button>
          ) : (
            <div className="d-flex gap-2">
              <Link to="/register">
                <button className="btn btn-sm btn-light">Register</button>
              </Link>
              <Link to="/">
                <button className="btn btn-sm btn-outline-light">Login</button>
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}

export default Header