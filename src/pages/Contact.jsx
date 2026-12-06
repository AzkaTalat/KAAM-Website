
import { useState } from 'react';
import {
  FaEnvelope,
  FaPhone,
  FaMapMarkerAlt,
  FaPaperPlane
} from 'react-icons/fa';

function Contact() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });

  const [success, setSuccess] = useState('');

  function handleChange(e) {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  }

  function handleSubmit(e) {
    e.preventDefault();

    setSuccess('Your message has been submitted successfully!');

    setFormData({
      name: '',
      email: '',
      subject: '',
      message: ''
    });
  }

  return (
    <div className="container py-5">
      <div className="text-center mb-5">
        <h1 className="fw-bold">Contact Us</h1>
        <p className="text-secondary">
          Have a question? We would love to hear from you.
        </p>
      </div>

      <div className="row g-4">
        <div className="col-md-5">
          <div
            className="rounded-4 p-4 h-100"
            style={{ background: '#132F3F', color: '#FFFFFF' }}
          >
            <h3 className="fw-bold mb-4">Get In Touch</h3>

            <div className="d-flex gap-3 mb-4">
              <FaEnvelope size={22} style={{ color: '#0F9D6A' }} />
              <div>
                <h6>Email</h6>
                <p className="text-light mb-0">support@kaam.com</p>
              </div>
            </div>

            <div className="d-flex gap-3 mb-4">
              <FaPhone size={22} style={{ color: '#0F9D6A' }} />
              <div>
                <h6>Phone</h6>
                <p className="text-light mb-0">Contact information coming soon</p>
              </div>
            </div>

            <div className="d-flex gap-3">
              <FaMapMarkerAlt size={22} style={{ color: '#0F9D6A' }} />
              <div>
                <h6>Location</h6>
                <p className="text-light mb-0">Pakistan</p>
              </div>
            </div>
          </div>
        </div>

        <div className="col-md-7">
          <div className="card border-0 shadow-sm rounded-4 p-4">
            <h3 className="fw-bold mb-4">Send Us a Message</h3>

            {success && (
              <div className="alert alert-success">
                {success}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="form-label">Full Name</label>
                <input
                  type="text"
                  name="name"
                  className="form-control"
                  placeholder="Enter your name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="mb-3">
                <label className="form-label">Email Address</label>
                <input
                  type="email"
                  name="email"
                  className="form-control"
                  placeholder="Enter your email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="mb-3">
                <label className="form-label">Subject</label>
                <input
                  type="text"
                  name="subject"
                  className="form-control"
                  placeholder="Enter subject"
                  value={formData.subject}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="mb-3">
                <label className="form-label">Message</label>
                <textarea
                  name="message"
                  className="form-control"
                  rows="5"
                  placeholder="Write your message..."
                  value={formData.message}
                  onChange={handleChange}
                  required
                />
              </div>

              <button type="submit" className="btn btn-primary px-4">
                <FaPaperPlane className="me-2" />
                Send Message
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Contact;
