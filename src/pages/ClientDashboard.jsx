
import { useEffect, useState } from 'react';
import {
  FaClipboardList,
  FaTasks,
  FaFileAlt,
  FaUsers,
  FaPlus,
  FaSearch,
  FaUserCircle
} from 'react-icons/fa';
import { Link, useNavigate } from 'react-router-dom';

function readStorage(key) {
  try {
    return JSON.parse(localStorage.getItem(key)) || [];
  } catch {
    return [];
  }
}

function ClientDashboard() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [stats, setStats] = useState({
    totalTasks: 0,
    activeTasks: 0,
    totalOffers: 0,
    hiredWorkers: 0
  });

  useEffect(() => {
    const currentUser = JSON.parse(
      localStorage.getItem('kaamCurrentUser') || 'null'
    );

    if (!currentUser) {
      navigate('/login');
      return;
    }

    setUser(currentUser);

    const tasks = readStorage('kaamTasks').filter(
      task => task.clientEmail === currentUser.email
    );

    const offers = readStorage('kaamOffers').filter(
      offer => offer.clientEmail === currentUser.email
    );

    setStats({
      totalTasks: tasks.length,
      activeTasks: tasks.filter(
        task => task.status === 'In Progress'
      ).length,
      totalOffers: offers.length,
      hiredWorkers: tasks.filter(
        task => task.assignedWorkerEmail
      ).length
    });
  }, [navigate]);

  if (!user) return null;

  const statCards = [
    {
      title: 'Posted Tasks',
      value: stats.totalTasks,
      icon: <FaClipboardList />,
      color: 'green'
    },
    {
      title: 'Active Tasks',
      value: stats.activeTasks,
      icon: <FaTasks />,
      color: 'blue'
    },
    {
      title: 'Received Offers',
      value: stats.totalOffers,
      icon: <FaFileAlt />,
      color: 'orange'
    },
    {
      title: 'Hired Workers',
      value: stats.hiredWorkers,
      icon: <FaUsers />,
      color: 'purple'
    }
  ];

  const quickActions = [
    {
      title: 'Post a Task',
      description: 'Create a new task and find skilled workers.',
      icon: <FaPlus />,
      path: '/post-task'
    },
    {
      title: 'My Tasks',
      description: 'View and manage all your posted tasks.',
      icon: <FaClipboardList />,
      path: '/client-tasks'
    },
    {
      title: 'Browse Workers',
      description: 'Explore workers and find the right skills.',
      icon: <FaSearch />,
      path: '/browse-workers'
    },
    {
      title: 'Received Offers',
      description: 'Review offers submitted by workers.',
      icon: <FaFileAlt />,
      path: '/client-offers'
    },
    {
      title: 'My Profile',
      description: 'View and update your account information.',
      icon: <FaUserCircle />,
      path: '/profile'
    }
  ];

  return (
    <div className="dashboard-page-content">
      <div className="dashboard-welcome mb-4">
        <div>
          <p className="mb-2">CLIENT WORKSPACE</p>
          <h2 className="fw-bold mb-2">
            Welcome back, {user.name}!
          </h2>
          <p className="mb-0">
            Manage your tasks, connect with skilled workers, and track your work.
          </p>
        </div>
      </div>

      <div className="row g-3 mb-4">
        {statCards.map((item, index) => (
          <div className="col-12 col-sm-6 col-xl-3" key={index}>
            <div className="stat-card h-100">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <p className="text-muted mb-2">{item.title}</p>
                  <h3 className="fw-bold mb-0">{item.value}</h3>
                </div>
                <div className="stat-icon">
                  {item.icon}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
        <div>
          <h4 className="fw-bold mb-1">Quick Actions</h4>
          <p className="text-muted mb-0">
            Choose what you would like to do next.
          </p>
        </div>
      </div>

      <div className="row g-3">
        {quickActions.map((action, index) => (
          <div className="col-12 col-md-6 col-xl-4" key={index}>
            <Link
              to={action.path}
              className="quick-action dashboard-action-card text-decoration-none h-100"
            >
              <div className="quick-action-icon">
                {action.icon}
              </div>

              <h5 className="fw-bold mt-3 mb-2">
                {action.title}
              </h5>

              <p className="text-muted mb-0">
                {action.description}
              </p>
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}

export default ClientDashboard;
