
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
  FaHome
} from 'react-icons/fa';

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

  useEffect(() => {
    if (!currentUser) {
      navigate('/login');
    }
  }, [currentUser, navigate]);

  const workerPaths = [
    '/worker-dashboard',
    '/worker-jobs',
    '/worker-offers',
    '/worker-earnings',
    '/browse-jobs',
    '/send-offer'
  ];

  const isWorker =
    workerPaths.includes(location.pathname) ||
    (location.pathname === '/profile' &&
      (currentUser?.activeMode || currentUser?.role) === 'worker');

  const menuItems = isWorker
    ? [
        { title: 'Dashboard', path: '/worker-dashboard', icon: <FaHome /> },
        { title: 'My Jobs', path: '/worker-jobs', icon: <FaBriefcase /> },
        { title: 'Browse Jobs', path: '/browse-jobs', icon: <FaSearchIcon /> },
        { title: 'My Offers', path: '/worker-offers', icon: <FaFileAlt /> },
        { title: 'Earnings', path: '/worker-earnings', icon: <FaMoneyBillWave /> },
        { title: 'My Profile', path: '/profile', icon: <FaUserCircle /> }
      ]
    : [
        { title: 'Dashboard', path: '/client-dashboard', icon: <FaHome /> },
        { title: 'Post a Task', path: '/post-task', icon: <FaPlus /> },
        { title: 'My Tasks', path: '/client-tasks', icon: <FaClipboardList /> },
        { title: 'Browse Workers', path: '/browse-workers', icon: <FaUsers /> },
        { title: 'Received Offers', path: '/client-offers', icon: <FaFileAlt /> },
        { title: 'My Profile', path: '/profile', icon: <FaUserCircle /> }
      ];

  function switchMode() {
    if (!currentUser) return;

    const newMode = isWorker ? 'client' : 'worker';

    const updatedUser = {
      ...currentUser,
      activeMode: newMode
    };

    localStorage.setItem(
      'kaamCurrentUser',
      JSON.stringify(updatedUser)
    );

    const users = JSON.parse(localStorage.getItem('kaamUsers') || '[]');

    const updatedUsers = users.map(user =>
      user.email === currentUser.email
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

  function handleLogout() {
    localStorage.removeItem('kaamCurrentUser');
    setCurrentUser(null);
    navigate('/login');
  }

  if (!currentUser) return null;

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
            <FaUserCircle />
          </div>
          <div>
            <h6>{currentUser.name}</h6>
            <span>{isWorker ? 'Worker Account' : 'Client Account'}</span>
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
              <span className="sidebar-link-icon">{item.icon}</span>
              <span>{item.title}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <button
            className="sidebar-link sidebar-action"
            onClick={switchMode}
          >
            <span className="sidebar-link-icon">
              <FaExchangeAlt />
            </span>
            Switch to {isWorker ? 'Client' : 'Worker'}
          </button>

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

          <div>
            <h5 className="mb-1">
              {isWorker ? 'Worker Dashboard' : 'Client Dashboard'}
            </h5>
            <p className="text-muted mb-0">
              Welcome, {currentUser.name}
            </p>
          </div>

          <div className="dashboard-header-user">
            <FaUserCircle />
            <span>{currentUser.name}</span>
          </div>
        </header>

        <Outlet />
      </main>
    </div>
  );
}

function FaSearchIcon() {
  return <FaBriefcase />;
}

export default DashboardLayout;
