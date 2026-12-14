
import { useEffect, useState } from 'react';
import {
  NavLink,
  Outlet,
  useLocation,
  useNavigate
} from 'react-router-dom';

import {
  FaBriefcase,
  FaClipboardList,
  FaUsers,
  FaFileAlt,
  FaPlus,
  FaMoneyBillWave,
  FaUserCircle,
  FaExchangeAlt,
  FaSignOutAlt,
  FaBars,
  FaTimes,
  FaHome,
  FaSearch,
  FaShieldAlt,
  FaStar,
  FaBookmark
} from 'react-icons/fa';

import NotificationBell from './NotificationBell';

function readCurrentUser() {
  try {
    return JSON.parse(localStorage.getItem('kaamCurrentUser') || 'null');
  } catch {
    return null;
  }
}

function DashboardLayout() {
  const navigate = useNavigate();
  const location = useLocation();

  const [currentUser, setCurrentUser] = useState(readCurrentUser);
  const [menuOpen, setMenuOpen] = useState(false);
  const [authStatus, setAuthStatus] = useState('checking');

  // Verify JWT Token with Backend
  useEffect(() => {
    const token = localStorage.getItem('kaamToken');
    const user = readCurrentUser();

    if (!token || !user) {
      localStorage.removeItem('kaamCurrentUser');
      setCurrentUser(null);
      setAuthStatus('unauthorized');
      navigate('/login', { replace: true });
      return;
    }

    async function verifyToken() {
      try {
        const response = await fetch(
          'http://localhost:5000/api/auth/me',
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        const data = await response.json();

        if (response.status === 401) {
          throw new Error('INVALID_TOKEN');
        }

        if (!response.ok) {
          throw new Error(data.message || 'Server error');
        }

        setAuthStatus('authorized');

      } catch (error) {
        console.error('Authentication error:', error);

        if (error.message === 'INVALID_TOKEN') {
          localStorage.removeItem('kaamToken');
          localStorage.removeItem('kaamCurrentUser');

          setCurrentUser(null);
          setAuthStatus('unauthorized');

          navigate('/login', { replace: true });
        } else {
          setAuthStatus('error');
        }
      }
    }

    verifyToken();
  }, [navigate]);

  const isAdmin =
    currentUser?.role === 'admin' ||
    currentUser?.activeMode === 'admin';

  const workerPaths = [
    '/worker-dashboard',
    '/worker-jobs',
    '/worker-offers',
    '/worker-earnings',
    '/worker-payments',
    '/worker-reviews',
    '/browse-jobs',
    '/saved-jobs',
    '/send-offer'
  ];

  const isJobDetailsPage =
    location.pathname.startsWith('/job-details/');

  const isWorker =
    !isAdmin &&
    (
      workerPaths.includes(location.pathname) ||
      isJobDetailsPage ||
      (
        location.pathname === '/profile' &&
        (currentUser?.activeMode || currentUser?.role) === 'worker'
      )
    );

  // Dashboard Route Protection
  useEffect(() => {
    if (!currentUser) {
      return;
    }

    if (isAdmin && !location.pathname.startsWith('/admin-')) {
      navigate('/admin-dashboard', { replace: true });
      return;
    }

    if (!isAdmin && location.pathname.startsWith('/admin-')) {
      navigate(
        isWorker ? '/worker-dashboard' : '/client-dashboard',
        { replace: true }
      );
    }
  }, [currentUser, isAdmin, isWorker, location.pathname, navigate]);

  const adminMenuItems = [
    { title: 'Dashboard', path: '/admin-dashboard', icon: <FaHome /> },
    { title: 'Manage Payments', path: '/admin-payments', icon: <FaMoneyBillWave /> }
  ];

  const workerMenuItems = [
    { title: 'Dashboard', path: '/worker-dashboard', icon: <FaHome /> },
    { title: 'My Jobs', path: '/worker-jobs', icon: <FaBriefcase /> },
    { title: 'Browse Jobs', path: '/browse-jobs', icon: <FaSearch /> },
    { title: 'Saved Jobs', path: '/saved-jobs', icon: <FaBookmark /> },
    { title: 'My Offers', path: '/worker-offers', icon: <FaFileAlt /> },
    { title: 'Payment Confirmation', path: '/worker-payments', icon: <FaMoneyBillWave /> },
    { title: 'Earnings', path: '/worker-earnings', icon: <FaMoneyBillWave /> },
    { title: 'My Reviews', path: '/worker-reviews', icon: <FaStar /> },
    { title: 'My Profile', path: '/profile', icon: <FaUserCircle /> }
  ];

  const clientMenuItems = [
    { title: 'Dashboard', path: '/client-dashboard', icon: <FaHome /> },
    { title: 'Post a Task', path: '/post-task', icon: <FaPlus /> },
    { title: 'My Tasks', path: '/client-tasks', icon: <FaClipboardList /> },
    { title: 'Browse Workers', path: '/browse-workers', icon: <FaUsers /> },
    { title: 'Received Offers', path: '/client-offers', icon: <FaFileAlt /> },
    { title: 'My Payments', path: '/client-payments', icon: <FaMoneyBillWave /> },
    { title: 'My Profile', path: '/profile', icon: <FaUserCircle /> }
  ];

  const menuItems = isAdmin
    ? adminMenuItems
    : isWorker
      ? workerMenuItems
      : clientMenuItems;

  function switchMode() {
    if (!currentUser || isAdmin) return;

    const newMode = isWorker ? 'client' : 'worker';

    const updatedUser = {
      ...currentUser,
      activeMode: newMode
    };

    localStorage.setItem(
      'kaamCurrentUser',
      JSON.stringify(updatedUser)
    );

    let users = [];

    try {
      users = JSON.parse(localStorage.getItem('kaamUsers') || '[]');
    } catch {
      users = [];
    }

    const updatedUsers = users.map(user =>
      user.email?.toLowerCase() === currentUser.email?.toLowerCase()
        ? { ...user, activeMode: newMode }
        : user
    );

    localStorage.setItem('kaamUsers', JSON.stringify(updatedUsers));

    setCurrentUser(updatedUser);
    setMenuOpen(false);

    navigate(
      newMode === 'worker'
        ? '/worker-dashboard'
        : '/client-dashboard'
    );
  }

  // Logout
  function handleLogout() {
    localStorage.removeItem('kaamToken');
    localStorage.removeItem('kaamCurrentUser');

    setCurrentUser(null);
    setAuthStatus('unauthorized');

    navigate('/login', { replace: true });
  }

  // Authentication Loading
  if (authStatus === 'checking') {
    return (
      <div className="text-center p-5">
        Verifying your account...
      </div>
    );
  }

  // Backend Connection Error
  if (authStatus === 'error') {
    return (
      <div className="text-center p-5">
        <h5>Unable to connect to server</h5>
        <p>Please make sure the KAAM backend is running.</p>

        <button
          className="btn btn-success"
          onClick={() => window.location.reload()}
        >
          Try Again
        </button>
      </div>
    );
  }

  if (authStatus !== 'authorized' || !currentUser) {
    return null;
  }

  return (
    <div className="dashboard-layout">

      {menuOpen && (
        <div
          className="dashboard-overlay"
          onClick={() => setMenuOpen(false)}
        />
      )}

      <aside className={`dashboard-sidebar ${menuOpen ? 'show' : ''}`}>

        <div className="sidebar-brand">
          <h3>KAAM<span>.</span></h3>

          <button
            className="sidebar-close-btn"
            onClick={() => setMenuOpen(false)}
            aria-label="Close menu"
          >
            <FaTimes />
          </button>
        </div>

        <div className="sidebar-user-info">
          <div className="sidebar-user-icon">
            {isAdmin ? <FaShieldAlt /> : <FaUserCircle />}
          </div>

          <div>
            <h6>{currentUser.name}</h6>
            <span>
              {isAdmin
                ? 'Admin Account'
                : isWorker
                  ? 'Worker Account'
                  : 'Client Account'}
            </span>
          </div>
        </div>

        <p className="sidebar-menu-label">MAIN MENU</p>

        <nav className="sidebar-navigation">
          {menuItems.map(item => (
            <NavLink
              key={item.path}
              to={item.path}
              end
              onClick={() => setMenuOpen(false)}
              className={({ isActive }) =>
                `sidebar-link ${isActive ? 'active' : ''}`
              }
            >
              <span className="sidebar-link-icon">
                {item.icon}
              </span>

              <span>{item.title}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-bottom">

          {!isAdmin && (
            <button
              className="sidebar-link sidebar-action"
              onClick={switchMode}
            >
              <span className="sidebar-link-icon">
                <FaExchangeAlt />
              </span>

              Switch to {isWorker ? 'Client' : 'Worker'}
            </button>
          )}

          <button
            className="sidebar-link sidebar-action logout-link"
            onClick={handleLogout}
          >
            <span className="sidebar-link-icon">
              <FaSignOutAlt />
            </span>

            Log Out
          </button>

        </div>
      </aside>

      <main className="dashboard-content">

        <header className="dashboard-header">

          <button
            className="dashboard-menu-toggle"
            onClick={() => setMenuOpen(true)}
            aria-label="Open menu"
          >
            <FaBars />
          </button>

          <div className="dashboard-header-title">
            <h5 className="mb-1">
              {isAdmin
                ? 'Admin Dashboard'
                : isWorker
                  ? 'Worker Dashboard'
                  : 'Client Dashboard'}
            </h5>

            <p className="text-muted mb-0">
              Welcome, {currentUser.name}
            </p>
          </div>

          <div
            className="dashboard-header-actions"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '18px',
              marginLeft: 'auto'
            }}
          >
            <NotificationBell currentUser={currentUser} />

            <div className="dashboard-header-user">
              <FaUserCircle />
              <span>{currentUser.name}</span>
            </div>
          </div>

        </header>

        <Outlet />

      </main>
    </div>
  );
}

export default DashboardLayout;
