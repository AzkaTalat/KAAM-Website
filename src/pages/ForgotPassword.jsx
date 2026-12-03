
import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FaBriefcase,
  FaEnvelope,
  FaArrowLeft,
  FaCheckCircle
} from 'react-icons/fa';

function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  function handleReset(e) {
    e.preventDefault();

    setMessage('');
    setError('');

    if (!email.trim()) {
      setError('Please enter your email address.');
      return;
    }

    const users = JSON.parse(
      localStorage.getItem('kaamUsers') || '[]'
    );

    const matchedUser = users.find(
      user =>
        user.email?.toLowerCase() ===
        email.trim().toLowerCase()
    );

    if (!matchedUser) {
      setError('No account found with this email address.');
      return;
    }

    setMessage(
      'Your account was found. Password reset email functionality will be available after Firebase integration.'
    );
  }

  return (
    <section className="auth-section">
      <div className="container">
        <div className="auth-card">

          <div className="auth-logo">
            <FaBriefcase />
            <span>KAAM.</span>
          </div>

          <h2>Forgot Password?</h2>

          <p className="auth-subtitle">
            Enter your registered email address to reset your password.
          </p>

          <form onSubmit={handleReset}>
            <label>Email Address</label>

            <div className="auth-input">
              <FaEnvelope />
              <input
                type="email"
                placeholder="Enter your registered email"
                value={email}
                onChange={e => setEmail(e.target.value)}
              />
            </div>

            {error && (
              <p className="auth-message">{error}</p>
            )}

            {message && (
              <div className="forgot-success">
                <FaCheckCircle />
                <p>{message}</p>
              </div>
            )}

            <button
              type="submit"
              className="btn btn-primary w-100 auth-btn"
            >
              Reset Password
            </button>
          </form>

          <p className="auth-bottom">
            <Link to="/login">
              <FaArrowLeft className="me-2" />
              Back to Login
            </Link>
          </p>

        </div>
      </div>
    </section>
  );
}

export default ForgotPassword;
