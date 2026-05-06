import React from 'react'

function AboutUs() {
  return (
    <div className="container mt-4">
      <div className="row">
        <div className="col-lg-8 mx-auto">
          {/* Hero Section */}
          <div className="text-center mb-5">
            <h1 className="display-5 fw-bold text-primary mb-3">About Student Management System</h1>
            <p className="lead">
              Streamlining educational administration for modern institutions
            </p>
          </div>

          {/* Mission Section */}
          <div className="card shadow-lg mb-4">
            <div className="card-body p-4">
              <h2 className="card-title text-center mb-4">
                <i className="bi bi-bullseye me-2 text-primary"></i>
                Our Mission
              </h2>
              <p className="card-text">
                To provide educational institutions with a comprehensive, user-friendly platform 
                that simplifies student management, enhances administrative efficiency, and improves 
                the overall educational experience through technology.
              </p>
            </div>
          </div>

          {/* What We Offer */}
          <div className="card shadow-lg mb-4">
            <div className="card-body p-4">
              <h2 className="card-title text-center mb-4">
                <i className="bi bi-list-check me-2 text-primary"></i>
                What We Offer
              </h2>
              
              <div className="row">
                <div className="col-md-6 mb-3">
                  <div className="d-flex">
                    <div className="flex-shrink-0">
                      <i className="bi bi-people fs-4 text-primary"></i>
                    </div>
                    <div className="flex-grow-1 ms-3">
                      <h5>Student Management</h5>
                      <p className="mb-0">Comprehensive student profiles with academic and personal information.</p>
                    </div>
                  </div>
                </div>

                <div className="col-md-6 mb-3">
                  <div className="d-flex">
                    <div className="flex-shrink-0">
                      <i className="bi bi-book fs-4 text-primary"></i>
                    </div>
                    <div className="flex-grow-1 ms-3">
                      <h5>Course Management</h5>
                      <p className="mb-0">Organize courses, assign teachers, and manage course materials.</p>
                    </div>
                  </div>
                </div>

                <div className="col-md-6 mb-3">
                  <div className="d-flex">
                    <div className="flex-shrink-0">
                      <i className="bi bi-clipboard-check fs-4 text-primary"></i>
                    </div>
                    <div className="flex-grow-1 ms-3">
                      <h5>Enrollment System</h5>
                      <p className="mb-0">Easy course enrollment and registration management.</p>
                    </div>
                  </div>
                </div>

                <div className="col-md-6 mb-3">
                  <div className="d-flex">
                    <div className="flex-shrink-0">
                      <i className="bi bi-graph-up fs-4 text-primary"></i>
                    </div>
                    <div className="flex-grow-1 ms-3">
                      <h5>Department Management</h5>
                      <p className="mb-0">Organize academic departments and their resources.</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Team Section */}
          <div className="card shadow-lg mb-4">
            <div className="card-body p-4">
              <h2 className="card-title text-center mb-4">
                <i className="bi bi-people-fill me-2 text-primary"></i>
                Our Team
              </h2>
              <p className="card-text text-center mb-4">
                We are a team of passionate educators and developers dedicated to improving 
                educational administration through technology.
              </p>
              
              <div className="row text-center">
                <div className="col-md-4 mb-3">
                  <div className="p-3 border rounded">
                    <div className="mb-3">
                      <i className="bi bi-person-circle fs-1 text-primary"></i>
                    </div>
                    <h5>Dr. Sarah Johnson</h5>
                    <p className="text-muted">Education Specialist</p>
                  </div>
                </div>

                <div className="col-md-4 mb-3">
                  <div className="p-3 border rounded">
                    <div className="mb-3">
                      <i className="bi bi-person-circle fs-1 text-primary"></i>
                    </div>
                    <h5>Michael Chen</h5>
                    <p className="text-muted">Lead Developer</p>
                  </div>
                </div>

                <div className="col-md-4 mb-3">
                  <div className="p-3 border rounded">
                    <div className="mb-3">
                      <i className="bi bi-person-circle fs-1 text-primary"></i>
                    </div>
                    <h5>Priya Sharma</h5>
                    <p className="text-muted">System Architect</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Stats Section */}
          <div className="text-center mt-5">
            <h3 className="mb-4">Why Choose Our System?</h3>
            <div className="row">
              <div className="col-md-3 mb-3">
                <div className="p-3 bg-light rounded">
                  <h2 className="text-primary">500+</h2>
                  <p>Active Users</p>
                </div>
              </div>
              <div className="col-md-3 mb-3">
                <div className="p-3 bg-light rounded">
                  <h2 className="text-primary">50+</h2>
                  <p>Institutions</p>
                </div>
              </div>
              <div className="col-md-3 mb-3">
                <div className="p-3 bg-light rounded">
                  <h2 className="text-primary">99%</h2>
                  <p>Satisfaction Rate</p>
                </div>
              </div>
              <div className="col-md-3 mb-3">
                <div className="p-3 bg-light rounded">
                  <h2 className="text-primary">24/7</h2>
                  <p>Support Available</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AboutUs