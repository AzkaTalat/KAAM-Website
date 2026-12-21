
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { GoogleLogin } from '@react-oauth/google';

import {
  FaBriefcase,
  FaEnvelope,
  FaLock,
  FaEye,
  FaEyeSlash
} from 'react-icons/fa';

import { apiRequest } from '../utils/api';

function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  function saveLoginSession(data) {
    const loggedInUser = data.user;

    if (!data.token || !loggedInUser) {
      throw new Error('Invalid login response from server.');
    }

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
  }

  async function handleLogin(e) {
    e.preventDefault();
    setError('');

    const enteredEmail = email.trim().toLowerCase();

    if (!enteredEmail || !password) {
      setError('Please enter your email and password.');
      return;
    }

    try {
      setLoading(true);

      const data = await apiRequest('/auth/login', {
        method: 'POST',
        body: JSON.stringify({
          email: enteredEmail,
          password
        })
      });

      saveLoginSession(data);
    } catch (err) {
      setError(err.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogleLogin(credentialResponse) {
    setError('');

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

      saveLoginSession(data);
    } catch (err) {
      setError(err.message || 'Google login failed. Please try again.');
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

          <h2>Welcome Back!</h2>

          <p className="auth-subtitle">
            Login to continue to your KAAM account.
          </p>

          <form onSubmit={handleLogin} autoComplete="off">
            <label>Email Address</label>

            <div className="auth-input">
              <FaEnvelope />
              <input
                type="email"
                name="kaam-login-email"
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
                name="kaam-login-password"
                placeholder="Enter your password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                autoComplete="current-password"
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

            <div className="forgot-password-link">
              <Link to="/forgot-password">
                Forgot Password?
              </Link>
            </div>

            {error && (
              <p className="auth-message">{error}</p>
            )}

            <button
              type="submit"
              className="btn btn-primary w-100 auth-btn"
              disabled={loading}
            >
              {loading ? 'Logging in...' : 'Login'}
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
              onSuccess={handleGoogleLogin}
              onError={() => {
                setError('Google login was unsuccessful. Please try again.');
              }}
              theme="outline"
              size="large"
              text="continue_with"
              shape="rectangular"
              width="400"
            />
          </div>

          <p className="auth-bottom">
            Don't have an account?{' '}
            <Link to="/signup">Sign Up</Link>
          </p>

          <button
            className="back-home"
            onClick={() => navigate('/')}
          >
            Back to Home
          </button>

        </div>
      </div>
    </section>
  );
}

export default Login;
