
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { GoogleLogin } from '@react-oauth/google';

import {
  FaBriefcase,
  FaUser,
  FaEnvelope,
  FaLock,
  FaEye,
  FaEyeSlash
} from 'react-icons/fa';

import { addNotification } from '../utils/notifications';
import { apiRequest } from '../utils/api';

function Signup() {
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSignup(e) {
    e.preventDefault();

    setError('');
    setSuccess('');

    if (!name.trim() || !email.trim() || !password) {
      setError('Please fill in all fields.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    const cleanEmail = email.trim().toLowerCase();

    try {
      setLoading(true);

      const data = await apiRequest('/auth/signup', {
        method: 'POST',
        body: JSON.stringify({
          name: name.trim(),
          email: cleanEmail,
          password
        })
      });

      addNotification({
        recipientEmail: 'admin@kaam.com',
        title: 'New User Registered',
        message: `${name.trim()} (${cleanEmail}) registered successfully with Client and Worker modes.`,
        type: 'user'
      });

      setSuccess(
        data.message || 'Account created successfully!'
      );

      setTimeout(() => {
        navigate('/login');
      }, 1200);

    } catch (err) {
      setError(
        err.message || 'Unable to create account. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogleSignup(credentialResponse) {
    setError('');
    setSuccess('');

    if (!credentialResponse.credential) {
      setError('Google authentication failed. Please try again.');
      return;
    }

    try {
      setLoading(true);

      const data = await apiRequest('/auth/google', {
        method: 'POST',
        body: JSON.stringify({
          credential: credentialResponse.credential
        })
      });

      if (!data.token || !data.user) {
        throw new Error('Invalid response from server.');
      }

      const loggedInUser = data.user;
      const modes = loggedInUser.modes || ['client', 'worker'];
      const activeMode = loggedInUser.activeMode || 'client';

      const currentUser = {
        id: loggedInUser.id,
        name: loggedInUser.name,
        email: loggedInUser.email,
        modes,
        activeMode,
        isAdmin: loggedInUser.isAdmin === true
      };

      localStorage.setItem('kaamToken', data.token);
      localStorage.setItem(
        'kaamCurrentUser',
        JSON.stringify(currentUser)
      );
      localStorage.setItem('activeMode', activeMode);

      if (currentUser.isAdmin) {
        navigate('/admin-dashboard');
      } else if (activeMode === 'worker') {
        navigate('/worker-dashboard');
      } else {
        navigate('/client-dashboard');
      }

    } catch (err) {
      setError(
        err.message || 'Google signup failed. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="auth-section">
      <div className="container">
        <div className="auth-card">

          <div className="auth-logo">
            <FaBriefcase />
            <span>KAAM.</span>
          </div>

          <h2>Create Your Account</h2>

          <p className="auth-subtitle">
            One account for hiring and finding work.
          </p>

          <form onSubmit={handleSignup} autoComplete="off">

            <label>Full Name</label>

            <div className="auth-input">
              <FaUser />
              <input
                type="text"
                name="kaam-signup-name"
                placeholder="Enter your full name"
                value={name}
                onChange={e => setName(e.target.value)}
                autoComplete="off"
              />
            </div>

            <label>Email Address</label>

            <div className="auth-input">
              <FaEnvelope />
              <input
                type="email"
                name="kaam-signup-email"
                placeholder="Enter your email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                autoComplete="off"
              />
            </div>

            <label>Password</label>

            <div className="auth-input password-input">
              <FaLock />

              <input
                type={showPassword ? 'text' : 'password'}
                name="kaam-signup-password"
                placeholder="Create a password (min. 6 characters)"
                value={password}
                onChange={e => setPassword(e.target.value)}
                autoComplete="new-password"
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <FaEyeSlash /> : <FaEye />}
              </button>
            </div>

            <p className="auth-subtitle">
              Your account includes both Client and Worker modes.
              You can switch between them anytime.
            </p>

            {error && (
              <p className="auth-message">{error}</p>
            )}

            {success && (
              <p className="auth-success">{success}</p>
            )}

            <button
              type="submit"
              className="btn btn-primary w-100 auth-btn"
              disabled={loading}
            >
              {loading ? 'Creating Account...' : 'Create Account'}
            </button>

          </form>

          <div className="auth-divider">
            <span>OR</span>
          </div>

          <div
            className="google-login-wrapper"
            style={{
              width: '100%',
              maxWidth: '400px',
              margin: '0 auto',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center'
            }}
          >
            <GoogleLogin
              onSuccess={handleGoogleSignup}
              onError={() => {
                setError(
                  'Google signup was unsuccessful. Please try again.'
                );
              }}
              theme="outline"
              size="large"
              text="continue_with"
              shape="rectangular"
              width="400"
            />
          </div>

          <p className="auth-bottom">
            Already have an account?{' '}
            <Link to="/login">Login</Link>
          </p>

        </div>
      </div>
    </section>
  );
}

export default Signup;
