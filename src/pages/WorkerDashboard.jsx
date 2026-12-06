
import { useEffect, useState } from 'react';
import {
  FaBriefcase,
  FaTasks,
  FaFileAlt,
  FaMoneyBillWave,
  FaSearch,
  FaUserCircle,
  FaStar,
  FaCommentAlt
} from 'react-icons/fa';
import { Link, useNavigate } from 'react-router-dom';

function readStorage(key) {
  try {
    const data = JSON.parse(localStorage.getItem(key) || '[]');
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function WorkerDashboard() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [stats, setStats] = useState({
    availableJobs: 0,
    activeJobs: 0,
    submittedOffers: 0,
    totalEarnings: 0,
    averageRating: 0,
    totalReviews: 0
  });

  useEffect(() => {
    let currentUser;

    try {
      currentUser = JSON.parse(localStorage.getItem('kaamCurrentUser') || 'null');
    } catch {
      currentUser = null;
    }

    if (!currentUser) {
      navigate('/login');
      return;
    }

    setUser(currentUser);

    const allTasks = readStorage('kaamTasks');
    const allOffers = readStorage('kaamOffers');
    const allReviews = readStorage('kaamReviews');

    const email = currentUser.email?.toLowerCase();

    const myJobs = allTasks.filter(
      task => task.assignedWorkerEmail?.toLowerCase() === email
    );

    const myOffers = allOffers.filter(
      offer => offer.workerEmail?.toLowerCase() === email
    );

    const myReviews = allReviews.filter(
      review => review.workerEmail?.toLowerCase() === email
    );

    const completedJobs = myJobs.filter(task => task.status === 'Completed');

    const earnings = completedJobs.reduce(
      (total, task) => total + Number(task.agreedAmount || 0),
      0
    );

    const ratingTotal = myReviews.reduce(
      (total, review) => total + Number(review.rating || 0),
      0
    );

    setStats({
      availableJobs: allTasks.filter(task => task.status === 'Open').length,
      activeJobs: myJobs.filter(task => task.status === 'In Progress').length,
      submittedOffers: myOffers.length,
      totalEarnings: earnings,
      averageRating: myReviews.length ? ratingTotal / myReviews.length : 0,
      totalReviews: myReviews.length
    });
  }, [navigate]);

  if (!user) return null;

  const statCards = [
    { title: 'Available Jobs', value: stats.availableJobs, icon: <FaBriefcase /> },
    { title: 'Active Jobs', value: stats.activeJobs, icon: <FaTasks /> },
    { title: 'Submitted Offers', value: stats.submittedOffers, icon: <FaFileAlt /> },
    { title: 'Total Earnings', value: `Rs. ${stats.totalEarnings.toLocaleString()}`, icon: <FaMoneyBillWave /> },
    { title: 'Average Rating', value: `${stats.averageRating.toFixed(1)} / 5`, icon: <FaStar /> },
    { title: 'Total Reviews', value: stats.totalReviews, icon: <FaCommentAlt /> }
  ];

  const quickActions = [
    {
      title: 'Browse Jobs',
      description: 'Find available tasks that match your skills.',
      icon: <FaSearch />,
      path: '/browse-jobs'
    },
    {
      title: 'My Jobs',
      description: 'Track your assigned and completed jobs.',
      icon: <FaBriefcase />,
      path: '/worker-jobs'
    },
    {
      title: 'My Offers',
      description: 'View the offers you have submitted.',
      icon: <FaFileAlt />,
      path: '/worker-offers'
    },
    {
      title: 'Earnings',
      description: 'Check your completed work and earnings.',
      icon: <FaMoneyBillWave />,
      path: '/worker-earnings'
    },
    {
      title: 'My Reviews',
      description: 'Read ratings and feedback from clients.',
      icon: <FaStar />,
      path: '/worker-reviews'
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
          <p className="mb-2">WORKER WORKSPACE</p>
          <h2 className="fw-bold mb-2">Welcome back, {user.name}!</h2>
          <p className="mb-0">
            Discover jobs, manage your offers, and keep track of your work.
          </p>
        </div>
      </div>

      <div className="row g-3 mb-4">
        {statCards.map((item, index) => (
          <div className="col-12 col-sm-6 col-xl-4" key={index}>
            <div className="stat-card h-100">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <p className="text-muted mb-2">{item.title}</p>
                  <h3 className="fw-bold mb-0">{item.value}</h3>
                </div>
                <div className="stat-icon">{item.icon}</div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="mb-3">
        <h4 className="fw-bold mb-1">Quick Actions</h4>
        <p className="text-muted mb-0">Manage your work from one place.</p>
      </div>

      <div className="row g-3">
        {quickActions.map((action, index) => (
          <div className="col-12 col-md-6 col-xl-4" key={index}>
            <Link
              to={action.path}
              className="quick-action dashboard-action-card text-decoration-none h-100"
            >
              <div className="quick-action-icon">{action.icon}</div>
              <h5 className="fw-bold mt-3 mb-2">{action.title}</h5>
              <p className="text-muted mb-0">{action.description}</p>
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}

export default WorkerDashboard;
