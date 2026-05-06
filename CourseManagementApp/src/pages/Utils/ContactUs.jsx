import React, { useState } from 'react'
import { toast } from 'react-toastify'
import { useNavigate } from 'react-router-dom'

function ContactUs() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    institution: '',
    subject: '',
    message: ''
  })
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    
    // Validation
    if (!formData.name.trim()) return toast.warn('Please enter your name')
    if (!formData.email.trim()) return toast.warn('Please enter your email')
    if (!formData.subject.trim()) return toast.warn('Please select a subject')
    if (!formData.message.trim()) return toast.warn('Please enter your message')

    setLoading(true)
    
    // Simulate API call
    setTimeout(() => {
      toast.success('Thank you! Your message has been sent. We\'ll respond within 24 hours.')
      setFormData({
        name: '',
        email: '',
        institution: '',
        subject: '',
        message: ''
      })
      setLoading(false)
    }, 1500)
  }

  return (
    <div className="container mt-4">
      <div className="row">
        {/* Contact Form */}
        <div className="col-lg-8 mb-4">
          <div className="card shadow-lg">
            <div className="card-header bg-primary text-white">
              <h3 className="mb-0">
                <i className="bi bi-envelope-paper me-2"></i>
                Contact Support
              </h3>
            </div>
            <div className="card-body p-4">
              <p className="text-muted mb-4">
                Have questions about our Student Management System? Fill out the form below 
                and our support team will get back to you as soon as possible.
              </p>
              
              <form onSubmit={handleSubmit}>
                <div className="row">
                  <div className="col-md-6 mb-3">
                    <label className="form-label">Your Name *</label>
                    <input
                      type="text"
                      name="name"
                      className="form-control"
                      placeholder="Enter your full name"
                      value={formData.name}
                      onChange={handleChange}
                      disabled={loading}
                    />
                  </div>

                  <div className="col-md-6 mb-3">
                    <label className="form-label">Email Address *</label>
                    <input
                      type="email"
                      name="email"
                      className="form-control"
                      placeholder="Enter your email"
                      value={formData.email}
                      onChange={handleChange}
                      disabled={loading}
                    />
                  </div>

                  <div className="col-md-6 mb-3">
                    <label className="form-label">Institution/Organization</label>
                    <input
                      type="text"
                      name="institution"
                      className="form-control"
                      placeholder="School/College/University"
                      value={formData.institution}
                      onChange={handleChange}
                      disabled={loading}
                    />
                  </div>

                  <div className="col-md-6 mb-3">
                    <label className="form-label">Subject *</label>
                    <select
                      name="subject"
                      className="form-select"
                      value={formData.subject}
                      onChange={handleChange}
                      disabled={loading}
                    >
                      <option value="">Select a subject</option>
                      <option value="Technical Support">Technical Support</option>
                      <option value="Account Inquiry">Account Inquiry</option>
                      <option value="Feature Request">Feature Request</option>
                      <option value="Billing Question">Billing Question</option>
                      <option value="General Inquiry">General Inquiry</option>
                    </select>
                  </div>

                  <div className="col-12 mb-3">
                    <label className="form-label">Message *</label>
                    <textarea
                      name="message"
                      className="form-control"
                      rows="6"
                      placeholder="Please describe your inquiry in detail..."
                      value={formData.message}
                      onChange={handleChange}
                      disabled={loading}
                    ></textarea>
                  </div>
                </div>

                <div className="d-flex justify-content-between mt-4">
                  <button
                    type="button"
                    className="btn btn-outline-secondary"
                    onClick={() => navigate(-1)}
                    disabled={loading}
                  >
                    <i className="bi bi-arrow-left me-2"></i>
                    Go Back
                  </button>
                  <button
                    type="submit"
                    className="btn btn-primary px-4"
                    disabled={loading}
                  >
                    {loading ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2"></span>
                        Sending...
                      </>
                    ) : (
                      <>
                        <i className="bi bi-send me-2"></i>
                        Send Message
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>

        {/* Contact Information */}
        <div className="col-lg-4">
          <div className="card shadow-lg mb-4">
            <div className="card-body p-4">
              <h4 className="card-title mb-4">
                <i className="bi bi-info-circle me-2 text-primary"></i>
                Contact Information
              </h4>
              
              <div className="mb-4">
                <div className="d-flex mb-3">
                  <div className="flex-shrink-0">
                    <i className="bi bi-envelope fs-4 text-primary"></i>
                  </div>
                  <div className="flex-grow-1 ms-3">
                    <h6>Email Support</h6>
                    <p className="mb-0">support@studentmanagement.edu</p>
                    <small className="text-muted">Response time: Within 24 hours</small>
                  </div>
                </div>

                <div className="d-flex mb-3">
                  <div className="flex-shrink-0">
                    <i className="bi bi-telephone fs-4 text-primary"></i>
                  </div>
                  <div className="flex-grow-1 ms-3">
                    <h6>Phone Support</h6>
                    <p className="mb-0">+1 (800) 123-4567</p>
                    <small className="text-muted">Mon-Fri, 9AM-6PM EST</small>
                  </div>
                </div>

                <div className="d-flex">
                  <div className="flex-shrink-0">
                    <i className="bi bi-building fs-4 text-primary"></i>
                  </div>
                  <div className="flex-grow-1 ms-3">
                    <h6>Office Address</h6>
                    <p className="mb-0">
                      123 Education Plaza<br />
                      Tech City, TC 12345<br />
                      United States
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-4">
                <h6>Support Hours</h6>
                <ul className="list-unstyled">
                  <li className="mb-2">
                    <i className="bi bi-clock me-2"></i>
                    Monday - Friday: 9:00 AM - 6:00 PM
                  </li>
                  <li className="mb-2">
                    <i className="bi bi-clock me-2"></i>
                    Saturday: 10:00 AM - 2:00 PM
                  </li>
                  <li>
                    <i className="bi bi-clock me-2"></i>
                    Sunday: Closed
                  </li>
                </ul>
              </div>
            </div>
          </div>

          {/* FAQ Quick Links */}
          <div className="card shadow-lg">
            <div className="card-body p-4">
              <h5 className="card-title mb-3">
                <i className="bi bi-question-circle me-2 text-primary"></i>
                Quick Help
              </h5>
              <div className="list-group">
                <button className="list-group-item list-group-item-action">
                  How to add a new student?
                </button>
                <button className="list-group-item list-group-item-action">
                  Course enrollment process
                </button>
                <button className="list-group-item list-group-item-action">
                  User role permissions
                </button>
                <button className="list-group-item list-group-item-action">
                  System requirements
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ContactUs