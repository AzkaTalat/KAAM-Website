
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  FaBriefcase,
  FaEnvelope,
  FaLock,
  FaUserShield
} from 'react-icons/fa';

const ADMIN_EMAIL = 'admin@kaam.com';
const ADMIN_PASSWORD = 'KAAMAdmin@123';

function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  function handleLogin(e) {
    e.preventDefault();
    setError('');

    const enteredEmail = email.trim().toLowerCase();

    if (!enteredEmail || !password) {
      setError('Please enter your email and password.');
      return;
    }

    // Demo Admin Login
    if (
      enteredEmail === ADMIN_EMAIL &&
      password === ADMIN_PASSWORD
    ) {
      const adminUser = {
        name: 'KAAM Admin',
        email: ADMIN_EMAIL,
        role: 'admin',
        activeMode: 'admin'
      };

      localStorage.setItem(
        'kaamCurrentUser',
        JSON.stringify(adminUser)
      );

      navigate('/admin-dashboard');
      return;
    }

    let users = [];

    try {
      users = JSON.parse(
        localStorage.getItem('kaamUsers') || '[]'
      );

      if (!Array.isArray(users)) {
        setError('Invalid account data.');
        return;
      }
    } catch {
      setError('Unable to read account data. Please try again.');
      return;
    }

    const matchedUser = users.find(
      user =>
        user.email?.trim().toLowerCase() === enteredEmail &&
        user.password === password
    );

    if (!matchedUser) {
      setError('Invalid email or password. Please try again.');
      return;
    }

    const activeMode =
      matchedUser.activeMode || matchedUser.role || 'client';

    const currentUser = {
      name: matchedUser.name,
      email: matchedUser.email,
      role: matchedUser.role || 'client',
      activeMode
    };

    localStorage.setItem(
      'kaamCurrentUser',
      JSON.stringify(currentUser)
    );

    if (activeMode === 'worker') {
      navigate('/worker-dashboard');
    } else {
      navigate('/client-dashboard');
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

          <form
            onSubmit={handleLogin}
            autoComplete="off"
          >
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

            <div className="auth-input">
              <FaLock />
              <input
                type="password"
                name="kaam-login-password"
                placeholder="Enter your password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                autoComplete="new-password"
              />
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
            >
              Login
            </button>
          </form>

          <div className="mt-4 p-3 rounded text-center"
            style={{ backgroundColor: '#E8F5EE' }}
          >
            <FaUserShield
              size={22}
              style={{ color: '#0F9D6A' }}
            />

            <h6 className="fw-bold mt-2">
              Admin Demo Login
            </h6>

            <p className="small mb-1">
              Email: admin@kaam.com
            </p>

            <p className="small mb-0">
              Password: KAAMAdmin@123
            </p>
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
