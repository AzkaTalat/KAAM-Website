
import { useEffect, useState } from 'react';

import {
  FaBriefcase,
  FaClipboardList,
  FaMoneyBillWave,
  FaSearch,
  FaBell,
  FaUserCircle,
  FaFileAlt,
  FaExchangeAlt
} from 'react-icons/fa';

import { Link, useNavigate } from 'react-router-dom';

function readStorage(key, fallback = []) {
  try {
    return JSON.parse(localStorage.getItem(key) || JSON.stringify(fallback));
  } catch {
    return fallback;
  }
}

function WorkerDashboard() {
  const navigate = useNavigate();

  const currentUser = readStorage('kaamCurrentUser', null);
  const workerName = currentUser?.name || 'Worker';

  const [offers, setOffers] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [availableJobs, setAvailableJobs] = useState([]);

  useEffect(() => {
    if (!currentUser?.email) {
      navigate('/login');
      return;
    }

    loadDashboardData();
  }, [currentUser?.email, navigate]);

  function loadDashboardData() {
    const allOffers = readStorage('kaamOffers', []);
    const allTasks = readStorage('kaamTasks', []);

    const workerOffers = allOffers.filter(
      (offer) =>
        offer.workerEmail?.toLowerCase() ===
        currentUser.email.toLowerCase()
    );

    const workerJobs = allTasks.filter(
      (task) =>
        task.assignedWorkerEmail?.toLowerCase() ===
          currentUser.email.toLowerCase() &&
        ['In Progress', 'Completed'].includes(task.status)
    );

    const openJobs = allTasks.filter(
      (task) =>
        task.status === 'Open' &&
        task.clientEmail?.toLowerCase() !==
          currentUser.email.toLowerCase()
    );

    setOffers(workerOffers);
    setJobs(workerJobs);
    setAvailableJobs(openJobs);
  }

  const activeJobs = jobs.filter(
    (job) => job.status === 'In Progress'
  );

  const completedJobs = jobs.filter(
    (job) => job.status === 'Completed'
  );

  const totalEarnings = completedJobs.reduce(
    (total, job) => total + Number(job.agreedAmount || 0),
    0
  );

  const stats = [
    {
      title: 'Available Jobs',
      value: availableJobs.length,
      icon: <FaSearch />
    },
    {
      title: 'Active Jobs',
      value: activeJobs.length,
      icon: <FaBriefcase />
    },
    {
      title: 'Submitted Offers',
      value: offers.length,
      icon: <FaFileAlt />
    },
    {
      title: 'Total Earnings',
      value: `PKR ${totalEarnings.toLocaleString()}`,
      icon: <FaMoneyBillWave />
    }
  ];

  // Switch to Client Mode
  function switchToClient() {
    if (!currentUser) {
      navigate('/login');
      return;
    }

    const updatedUser = {
      ...currentUser,
      activeMode: 'client'
    };

    localStorage.setItem(
      'kaamCurrentUser',
      JSON.stringify(updatedUser)
    );

    const users = readStorage('kaamUsers', []);

    const updatedUsers = users.map((user) =>
      user.email?.toLowerCase() === currentUser.email.toLowerCase()
        ? { ...user, activeMode: 'client' }
        : user
    );

    localStorage.setItem('kaamUsers', JSON.stringify(updatedUsers));

    navigate('/client-dashboard');
  }

  // Logout
  function handleLogout() {
    localStorage.removeItem('kaamCurrentUser');
    navigate('/login');
  }

  return (
    <div className="dashboard-page">
      <div className="container-fluid">
        <div className="row">

          {/* SIDEBAR */}
          <aside className="col-lg-2 dashboard-sidebar">
            <h4>
              <FaBriefcase /> KAAM.
            </h4>

            <p className="sidebar-label">WORKER MENU</p>

            <a href="#overview" className="sidebar-link active">
              <FaClipboardList /> Dashboard
            </a>

            <a href="#jobs" className="sidebar-link">
              <FaBriefcase /> My Jobs
            </a>

            <Link to="/browse-jobs" className="sidebar-link">
              <FaSearch /> Browse Jobs
            </Link>

            <a href="#offers" className="sidebar-link">
              <FaFileAlt /> My Offers
            </a>

            <a href="#earnings" className="sidebar-link">
              <FaMoneyBillWave /> Earnings
            </a>

            <a href="#profile" className="sidebar-link">
              <FaUserCircle /> My Profile
            </a>

            <button
              type="button"
              className="sidebar-link mode-switch-link"
              onClick={switchToClient}
            >
              <FaExchangeAlt /> Switch to Client
            </button>

            <button
              type="button"
              className="sidebar-link logout-link"
              onClick={handleLogout}
            >
              Log Out
            </button>
          </aside>

          {/* MAIN CONTENT */}
          <main className="col-lg-10 dashboard-main" id="overview">

            {/* TOPBAR */}
            <div className="dashboard-topbar">
              <div>
                <h3>Worker Dashboard</h3>
                <p>Manage your work and explore new opportunities.</p>
              </div>

              <div className="dashboard-user">
                <FaBell />
                <FaUserCircle />
                <span>{workerName}</span>
              </div>
            </div>

            {/* WELCOME */}
            <div className="dashboard-welcome worker-welcome">
              <div>
                <span>WORKER PANEL</span>
                <h2>Welcome, {workerName}!</h2>
                <p>
                  Discover jobs, submit offers and grow your career.
                </p>
              </div>

              <Link to="/browse-jobs" className="btn btn-light">
                <FaSearch /> Find Jobs
              </Link>
            </div>

            {/* STATISTICS */}
            <div className="row g-4 mt-2">
              {stats.map((item, index) => (
                <div className="col-sm-6 col-xl-3" key={index}>
                  <div className="stat-card">
                    <div className="stat-icon">
                      {item.icon}
                    </div>

                    <p>{item.title}</p>
                    <h3>{item.value}</h3>
                  </div>
                </div>
              ))}
            </div>

            {/* QUICK ACTIONS */}
            <div className="dashboard-section">
              <h4>Quick Actions</h4>

              <div className="row g-3">
                <div className="col-md-4">
                  <Link to="/browse-jobs" className="quick-action">
                    <FaSearch />
                    <span>Find New Jobs</span>
                  </Link>
                </div>

                <div className="col-md-4">
                  <a href="#offers" className="quick-action">
                    <FaFileAlt />
                    <span>My Submitted Offers</span>
                  </a>
                </div>

                <div className="col-md-4">
                  <a href="#earnings" className="quick-action">
                    <FaMoneyBillWave />
                    <span>View Earnings</span>
                  </a>
                </div>
              </div>
            </div>

            {/* MY JOBS */}
            <div className="dashboard-section" id="jobs">
              <div className="section-title-row">
                <h4>My Jobs</h4>
                <span>{jobs.length} Jobs</span>
              </div>

              {jobs.length === 0 ? (
                <div className="card border-0 shadow-sm p-4 text-center">
                  <FaBriefcase
                    size={35}
                    className="mx-auto mb-3"
                    style={{ color: '#0F9D6A' }}
                  />

                  <h5>No Assigned Jobs Yet</h5>

                  <p className="text-secondary">
                    Jobs accepted by clients will appear here.
                  </p>

                  <Link
                    to="/browse-jobs"
                    className="btn btn-primary mx-auto"
                  >
                    Browse Jobs
                  </Link>
                </div>
              ) : (
                <div className="table-responsive">
                  <table className="table dashboard-table">
                    <thead>
                      <tr>
                        <th>Job Title</th>
                        <th>Client</th>
                        <th>Agreed Amount</th>
                        <th>Status</th>
                      </tr>
                    </thead>

                    <tbody>
                      {jobs.map((job) => (
                        <tr key={job.id}>
                          <td>{job.title}</td>
                          <td>{job.clientName || 'Client'}</td>
                          <td>
                            PKR {Number(job.agreedAmount || 0).toLocaleString()}
                          </td>
                          <td>
                            <span
                              className={`task-status ${job.status.toLowerCase().replace(' ', '-')}`}
                            >
                              {job.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* MY OFFERS */}
            <div className="dashboard-section" id="offers">
              <div className="section-title-row">
                <h4>My Submitted Offers</h4>
                <span>{offers.length} Offers</span>
              </div>

              {offers.length === 0 ? (
                <div className="card border-0 shadow-sm p-4 text-center">
                  <FaFileAlt
                    size={35}
                    className="mx-auto mb-3"
                    style={{ color: '#0F9D6A' }}
                  />

                  <h5>No Offers Submitted Yet</h5>

                  <p className="text-secondary mb-3">
                    Your submitted job offers will appear here.
                  </p>

                  <Link
                    to="/browse-jobs"
                    className="btn btn-primary mx-auto"
                  >
                    Browse Jobs
                  </Link>
                </div>
              ) : (
                <div className="row g-4">
                  {offers.map((offer) => (
                    <div className="col-12" key={offer.id}>
                      <div className="card border-0 shadow-sm p-4">
                        <div className="d-flex justify-content-between align-items-start flex-wrap gap-3">
                          <div>
                            <h5 className="fw-bold mb-1">
                              {offer.jobTitle}
                            </h5>

                            <p className="text-secondary mb-0">
                              Client: {offer.clientName || 'Client'}
                            </p>
                          </div>

                          <span
                            className={`badge ${
                              offer.status === 'Accepted'
                                ? 'bg-success'
                                : offer.status === 'Rejected'
                                  ? 'bg-danger'
                                  : 'bg-warning text-dark'
                            }`}
                          >
                            {offer.status || 'Pending'}
                          </span>
                        </div>

                        <hr />

                        <h5 className="mb-3">
                          <strong>Your Offer:</strong>{' '}
                          <span style={{ color: '#0F9D6A' }}>
                            PKR {Number(offer.amount || 0).toLocaleString()}
                          </span>
                        </h5>

                        <div
                          className="p-3 rounded mb-3"
                          style={{ background: '#E8F5EE' }}
                        >
                          <strong>Your Cover Message</strong>

                          <p className="mb-0 mt-2">
                            {offer.message}
                          </p>
                        </div>

                        <p className="text-secondary mb-0">
                          <strong>Submitted:</strong>{' '}
                          {offer.submittedAt
                            ? new Date(offer.submittedAt).toLocaleDateString()
                            : 'Not available'}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* AVAILABLE JOBS */}
            <div className="dashboard-section" id="available">
              <h4>Explore Available Jobs</h4>

              <p className="text-secondary">
                {availableJobs.length} open tasks are currently available.
              </p>

              <Link to="/browse-jobs" className="btn btn-primary">
                Browse Jobs
              </Link>
            </div>

            {/* EARNINGS */}
            <div className="dashboard-section" id="earnings">
              <h4>Earnings</h4>

              <div className="card border-0 shadow-sm p-4">
                <p className="text-secondary mb-2">
                  Earnings from completed jobs
                </p>

                <h3 className="fw-bold" style={{ color: '#0F9D6A' }}>
                  PKR {totalEarnings.toLocaleString()}
                </h3>

                <p className="text-secondary mb-0">
                  {completedJobs.length} completed jobs
                </p>
              </div>
            </div>

            {/* PROFILE */}
            <div className="dashboard-section" id="profile">
              <h4>My Profile</h4>

              <div className="card border-0 shadow-sm p-4">
                <p>
                  <strong>Name:</strong> {workerName}
                </p>

                <p className="mb-0">
                  <strong>Email:</strong> {currentUser?.email || 'Not available'}
                </p>
              </div>
            </div>

          </main>
        </div>
      </div>
    </div>
  );
}

export default WorkerDashboard;
