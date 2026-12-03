
import { useEffect, useState } from 'react';

import {
  FaBriefcase,
  FaClipboardList,
  FaUsers,
  FaFileAlt,
  FaPlus,
  FaSearch,
  FaBell,
  FaUserCircle,
  FaExchangeAlt,
  FaCheck,
  FaTimes,
  FaEdit,
  FaTrash,
  FaSave,
  FaBan
} from 'react-icons/fa';

import { Link, useNavigate } from 'react-router-dom';

const readStorage = (key) => {
  try {
    const data = JSON.parse(localStorage.getItem(key) || '[]');
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
};

const readCurrentUser = () => {
  try {
    return JSON.parse(localStorage.getItem('kaamCurrentUser') || 'null');
  } catch {
    return null;
  }
};

function ClientDashboard() {
  const navigate = useNavigate();

  const currentUser = readCurrentUser();

  const clientName = currentUser?.name || 'Client';
  const clientEmail = currentUser?.email?.toLowerCase();

  const [tasks, setTasks] = useState([]);
  const [offers, setOffers] = useState([]);
  const [editingTask, setEditingTask] = useState(null);

  const [editForm, setEditForm] = useState({
    title: '',
    category: '',
    description: '',
    budget: '',
    deadline: ''
  });

  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!clientEmail) {
      navigate('/login');
      return;
    }

    refreshData();
  }, [clientEmail, navigate]);

  function refreshData() {
    if (!clientEmail) return;

    const allTasks = readStorage('kaamTasks');
    const allOffers = readStorage('kaamOffers');

    setTasks(
      allTasks.filter(
        task => task.clientEmail?.toLowerCase() === clientEmail
      )
    );

    setOffers(
      allOffers.filter(
        offer => offer.clientEmail?.toLowerCase() === clientEmail
      )
    );
  }

  function updateOfferStatus(offerId, newStatus) {
    const allOffers = readStorage('kaamOffers');
    const allTasks = readStorage('kaamTasks');

    const selectedOffer = allOffers.find(
      offer =>
        String(offer.id) === String(offerId) &&
        offer.clientEmail?.toLowerCase() === clientEmail
    );

    if (!selectedOffer || selectedOffer.status === 'Accepted') {
      return;
    }

    if (!['Accepted', 'Rejected'].includes(newStatus)) {
      return;
    }

    const task = allTasks.find(
      item =>
        String(item.id) === String(selectedOffer.jobId) &&
        item.clientEmail?.toLowerCase() === clientEmail
    );

    if (!task || task.status !== 'Open') {
      setMessage('This task is no longer available for offers.');
      refreshData();
      return;
    }

    if (newStatus === 'Accepted') {
      const alreadyAccepted = allOffers.some(
        offer =>
          String(offer.jobId) === String(selectedOffer.jobId) &&
          offer.status === 'Accepted'
      );

      if (alreadyAccepted) {
        setMessage('An offer has already been accepted for this task.');
        refreshData();
        return;
      }

      const updatedOffers = allOffers.map(offer => {
        if (String(offer.jobId) !== String(selectedOffer.jobId)) {
          return offer;
        }

        if (String(offer.id) === String(offerId)) {
          return {
            ...offer,
            status: 'Accepted',
            updatedAt: new Date().toISOString()
          };
        }

        if (!offer.status || offer.status === 'Pending') {
          return {
            ...offer,
            status: 'Rejected',
            updatedAt: new Date().toISOString()
          };
        }

        return offer;
      });

      const updatedTasks = allTasks.map(item =>
        String(item.id) === String(selectedOffer.jobId)
          ? {
              ...item,
              status: 'In Progress',
              assignedWorkerEmail: selectedOffer.workerEmail,
              assignedWorkerName: selectedOffer.workerName,
              acceptedOfferId: selectedOffer.id,
              agreedAmount: Number(selectedOffer.amount),
              updatedAt: new Date().toISOString()
            }
          : item
      );

      localStorage.setItem('kaamOffers', JSON.stringify(updatedOffers));
      localStorage.setItem('kaamTasks', JSON.stringify(updatedTasks));

      setMessage('Offer accepted! Other pending offers were rejected.');
    } else {
      const updatedOffers = allOffers.map(offer =>
        String(offer.id) === String(offerId) &&
        offer.clientEmail?.toLowerCase() === clientEmail
          ? {
              ...offer,
              status: 'Rejected',
              updatedAt: new Date().toISOString()
            }
          : offer
      );

      localStorage.setItem('kaamOffers', JSON.stringify(updatedOffers));
      setMessage('Offer rejected successfully.');
    }

    refreshData();
  }

  function startEditing(task) {
    if (
      task.clientEmail?.toLowerCase() !== clientEmail ||
      task.status !== 'Open'
    ) {
      setMessage('Only your open tasks can be edited.');
      return;
    }

    setEditingTask(task.id);

    setEditForm({
      title: task.title || '',
      category: task.category || '',
      description: task.description || '',
      budget: task.budget || '',
      deadline: task.deadline || ''
    });

    setMessage('');
  }

  function saveTaskChanges(e) {
    e.preventDefault();

    const allTasks = readStorage('kaamTasks');

    const task = allTasks.find(
      item =>
        String(item.id) === String(editingTask) &&
        item.clientEmail?.toLowerCase() === clientEmail
    );

    if (!task || task.status !== 'Open') {
      setMessage('This task cannot be edited anymore.');
      setEditingTask(null);
      refreshData();
      return;
    }

    if (
      !editForm.title.trim() ||
      !editForm.category ||
      !editForm.description.trim() ||
      !Number.isFinite(Number(editForm.budget)) ||
      Number(editForm.budget) <= 0 ||
      !editForm.deadline
    ) {
      setMessage('Please complete all task fields correctly.');
      return;
    }

    const updatedTasks = allTasks.map(item =>
      String(item.id) === String(editingTask) &&
      item.clientEmail?.toLowerCase() === clientEmail
        ? {
            ...item,
            ...editForm,
            title: editForm.title.trim(),
            description: editForm.description.trim(),
            budget: Number(editForm.budget),
            updatedAt: new Date().toISOString()
          }
        : item
    );

    localStorage.setItem('kaamTasks', JSON.stringify(updatedTasks));

    setEditingTask(null);
    setMessage('Task updated successfully!');
    refreshData();
  }

  function deleteTask(taskId) {
    const task = tasks.find(
      item => String(item.id) === String(taskId)
    );

    if (!task || task.status !== 'Open') {
      setMessage('Only your open tasks can be deleted.');
      return;
    }

    const confirmed = window.confirm(
      'Are you sure you want to delete this task?'
    );

    if (!confirmed) return;

    const allTasks = readStorage('kaamTasks');
    const allOffers = readStorage('kaamOffers');

    const updatedTasks = allTasks.filter(
      item =>
        !(
          String(item.id) === String(taskId) &&
          item.clientEmail?.toLowerCase() === clientEmail
        )
    );

    const updatedOffers = allOffers.map(offer =>
      String(offer.jobId) === String(taskId) &&
      (!offer.status || offer.status === 'Pending')
        ? {
            ...offer,
            status: 'Rejected',
            updatedAt: new Date().toISOString()
          }
        : offer
    );

    localStorage.setItem('kaamTasks', JSON.stringify(updatedTasks));
    localStorage.setItem('kaamOffers', JSON.stringify(updatedOffers));

    setEditingTask(null);
    setMessage('Task deleted successfully.');
    refreshData();
  }

  function updateTaskStatus(taskId, newStatus) {
    const task = tasks.find(
      item => String(item.id) === String(taskId)
    );

    if (!task) return;

    if (
      newStatus === 'Completed' &&
      task.status !== 'In Progress'
    ) {
      setMessage('Only assigned tasks can be completed.');
      return;
    }

    if (
      newStatus === 'Cancelled' &&
      !['Open', 'In Progress'].includes(task.status)
    ) {
      setMessage('This task cannot be cancelled.');
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to mark this task as ${newStatus}?`
    );

    if (!confirmed) return;

    const allTasks = readStorage('kaamTasks');

    const updatedTasks = allTasks.map(item =>
      String(item.id) === String(taskId) &&
      item.clientEmail?.toLowerCase() === clientEmail
        ? {
            ...item,
            status: newStatus,
            updatedAt: new Date().toISOString()
          }
        : item
    );

    localStorage.setItem('kaamTasks', JSON.stringify(updatedTasks));

    if (newStatus === 'Cancelled') {
      const allOffers = readStorage('kaamOffers');

      const updatedOffers = allOffers.map(offer =>
        String(offer.jobId) === String(taskId) &&
        (!offer.status || offer.status === 'Pending')
          ? {
              ...offer,
              status: 'Rejected',
              updatedAt: new Date().toISOString()
            }
          : offer
      );

      localStorage.setItem('kaamOffers', JSON.stringify(updatedOffers));
    }

    setMessage(`Task marked as ${newStatus}.`);
    refreshData();
  }

  function switchToWorker() {
    if (!currentUser) {
      navigate('/login');
      return;
    }

    const updatedUser = {
      ...currentUser,
      activeMode: 'worker'
    };

    localStorage.setItem(
      'kaamCurrentUser',
      JSON.stringify(updatedUser)
    );

    const users = readStorage('kaamUsers');

    localStorage.setItem(
      'kaamUsers',
      JSON.stringify(
        users.map(user =>
          user.email?.toLowerCase() === clientEmail
            ? { ...user, activeMode: 'worker' }
            : user
        )
      )
    );

    navigate('/worker-dashboard');
  }

  function handleLogout() {
    localStorage.removeItem('kaamCurrentUser');
    navigate('/login');
  }

  const activeTasks = tasks.filter(
    task => ['Open', 'In Progress'].includes(task.status || 'Open')
  );

  const hiredWorkers = new Set(
    offers
      .filter(offer => offer.status === 'Accepted')
      .map(offer => offer.workerEmail?.toLowerCase())
      .filter(Boolean)
  ).size;

  const stats = [
    {
      title: 'Posted Tasks',
      value: tasks.length,
      icon: <FaClipboardList />
    },
    {
      title: 'Active Tasks',
      value: activeTasks.length,
      icon: <FaBriefcase />
    },
    {
      title: 'Total Offers',
      value: offers.length,
      icon: <FaFileAlt />
    },
    {
      title: 'Hired Workers',
      value: hiredWorkers,
      icon: <FaUsers />
    }
  ];

  function statusClass(status) {
    return (status || 'Open').toLowerCase().replace(/\s+/g, '-');
  }

  return (
    <div className="dashboard-page">
      <div className="container-fluid">
        <div className="row">

          <aside className="col-lg-2 dashboard-sidebar">
            <h4><FaBriefcase /> KAAM.</h4>
            <p className="sidebar-label">CLIENT MENU</p>

            <a href="#overview" className="sidebar-link active">
              <FaClipboardList /> Dashboard
            </a>

            <a href="#tasks" className="sidebar-link">
              <FaBriefcase /> My Tasks
            </a>

            <Link to="/browse-workers" className="sidebar-link">
              <FaUsers /> Browse Workers
            </Link>

            <a href="#offers" className="sidebar-link">
              <FaFileAlt /> Offers
            </a>

            <a href="#profile" className="sidebar-link">
              <FaUserCircle /> My Profile
            </a>

            <button
              type="button"
              className="sidebar-link mode-switch-link"
              onClick={switchToWorker}
            >
              <FaExchangeAlt /> Switch to Worker
            </button>

            <button
              type="button"
              className="sidebar-link logout-link"
              onClick={handleLogout}
            >
              Log Out
            </button>
          </aside>

          <main className="col-lg-10 dashboard-main" id="overview">

            <div className="dashboard-topbar">
              <div>
                <h3>Client Dashboard</h3>
                <p>Welcome back! Manage your tasks and workers.</p>
              </div>

              <div className="dashboard-user">
                <FaBell />
                <FaUserCircle />
                <span>{clientName}</span>
              </div>
            </div>

            <div className="dashboard-welcome">
              <div>
                <span>CLIENT PANEL</span>
                <h2>Welcome, {clientName}!</h2>
                <p>Post tasks, explore workers and manage your projects.</p>
              </div>

              <Link to="/post-task" className="btn btn-light">
                <FaPlus /> Post a Task
              </Link>
            </div>

            {message && (
              <div className="alert alert-info mt-3">
                {message}
                <button
                  type="button"
                  className="btn-close float-end"
                  onClick={() => setMessage('')}
                />
              </div>
            )}

            <div className="row g-4 mt-2">
              {stats.map((item, index) => (
                <div className="col-sm-6 col-xl-3" key={index}>
                  <div className="stat-card">
                    <div className="stat-icon">{item.icon}</div>
                    <p>{item.title}</p>
                    <h3>{String(item.value).padStart(2, '0')}</h3>
                  </div>
                </div>
              ))}
            </div>

            <div className="dashboard-section">
              <h4>Quick Actions</h4>

              <div className="row g-3">
                <div className="col-md-4">
                  <Link to="/post-task" className="quick-action">
                    <FaPlus />
                    <span>Post a New Task</span>
                  </Link>
                </div>

                <div className="col-md-4">
                  <Link to="/browse-workers" className="quick-action">
                    <FaSearch />
                    <span>Browse Workers</span>
                  </Link>
                </div>

                <div className="col-md-4">
                  <a href="#offers" className="quick-action">
                    <FaFileAlt />
                    <span>View Offers</span>
                  </a>
                </div>
              </div>
            </div>

            <div className="dashboard-section" id="tasks">
              <div className="section-title-row">
                <h4>My Posted Tasks</h4>
                <Link to="/post-task">
                  <FaPlus className="me-1" /> Post New Task
                </Link>
              </div>

              {tasks.length === 0 ? (
                <div className="card border-0 shadow-sm p-4 text-center">
                  <FaClipboardList
                    size={35}
                    className="mx-auto mb-3"
                    style={{ color: '#0F9D6A' }}
                  />
                  <h5>No Tasks Posted Yet</h5>
                  <p className="text-secondary">
                    Your posted tasks will appear here.
                  </p>
                  <Link to="/post-task" className="btn btn-primary mx-auto">
                    <FaPlus className="me-2" /> Post Your First Task
                  </Link>
                </div>
              ) : (
                <div className="table-responsive">
                  <table className="table dashboard-table">
                    <thead>
                      <tr>
                        <th>Task Name</th>
                        <th>Category</th>
                        <th>Budget</th>
                        <th>Deadline</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>

                    <tbody>
                      {tasks.map(task => (
                        <tr key={task.id}>
                          <td className="fw-semibold">{task.title}</td>
                          <td>{task.category}</td>
                          <td>PKR {Number(task.budget).toLocaleString()}</td>
                          <td>{task.deadline}</td>
                          <td>
                            <span className={`task-status ${statusClass(task.status)}`}>
                              {task.status || 'Open'}
                            </span>
                          </td>

                          <td>
                            <div className="d-flex gap-2 flex-wrap">
                              {task.status === 'Open' && (
                                <>
                                  <button
                                    type="button"
                                    className="btn btn-sm btn-outline-success"
                                    onClick={() => startEditing(task)}
                                    title="Edit task"
                                  >
                                    <FaEdit />
                                  </button>

                                  <button
                                    type="button"
                                    className="btn btn-sm btn-outline-danger"
                                    onClick={() => deleteTask(task.id)}
                                    title="Delete task"
                                  >
                                    <FaTrash />
                                  </button>
                                </>
                              )}

                              {task.status === 'In Progress' && (
                                <button
                                  type="button"
                                  className="btn btn-sm btn-success"
                                  onClick={() => updateTaskStatus(task.id, 'Completed')}
                                >
                                  <FaCheck className="me-1" />
                                  Complete
                                </button>
                              )}

                              {['Open', 'In Progress'].includes(task.status || 'Open') && (
                                <button
                                  type="button"
                                  className="btn btn-sm btn-outline-danger"
                                  onClick={() => updateTaskStatus(task.id, 'Cancelled')}
                                  title="Cancel task"
                                >
                                  <FaBan />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {editingTask !== null && (
              <div className="dashboard-section" id="edit-task">
                <div className="section-title-row">
                  <h4>Edit Task</h4>
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-secondary"
                    onClick={() => setEditingTask(null)}
                  >
                    <FaTimes /> Close
                  </button>
                </div>

                <form
                  className="card border-0 shadow-sm p-4"
                  onSubmit={saveTaskChanges}
                >
                  <div className="mb-3">
                    <label className="form-label">Task Title</label>
                    <input
                      className="form-control"
                      value={editForm.title}
                      onChange={e => setEditForm({
                        ...editForm,
                        title: e.target.value
                      })}
                      required
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label">Category</label>
                    <select
                      className="form-select"
                      value={editForm.category}
                      onChange={e => setEditForm({
                        ...editForm,
                        category: e.target.value
                      })}
                      required
                    >
                      <option value="">Select Category</option>
                      <option value="Technology">Technology</option>
                      <option value="Design & Creative">Design & Creative</option>
                      <option value="Home Services">Home Services</option>
                      <option value="Marketing">Marketing</option>
                    </select>
                  </div>

                  <div className="mb-3">
                    <label className="form-label">Description</label>
                    <textarea
                      className="form-control"
                      rows="4"
                      value={editForm.description}
                      onChange={e => setEditForm({
                        ...editForm,
                        description: e.target.value
                      })}
                      required
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label">Budget (PKR)</label>
                    <input
                      type="number"
                      className="form-control"
                      min="1"
                      value={editForm.budget}
                      onChange={e => setEditForm({
                        ...editForm,
                        budget: e.target.value
                      })}
                      required
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label">Deadline</label>
                    <input
                      type="date"
                      className="form-control"
                      min={new Date().toISOString().split('T')[0]}
                      value={editForm.deadline}
                      onChange={e => setEditForm({
                        ...editForm,
                        deadline: e.target.value
                      })}
                      required
                    />
                  </div>

                  <button type="submit" className="btn btn-success">
                    <FaSave className="me-2" /> Save Changes
                  </button>
                </form>
              </div>
            )}

            <div className="dashboard-section" id="offers">
              <div className="section-title-row">
                <h4>Received Offers</h4>
                <span>{offers.length} Offers</span>
              </div>

              {offers.length === 0 ? (
                <div className="card border-0 shadow-sm p-4 text-center">
                  <FaFileAlt
                    size={35}
                    className="mx-auto mb-3"
                    style={{ color: '#0F9D6A' }}
                  />
                  <h5>No Offers Received Yet</h5>
                  <p className="text-secondary mb-0">
                    Offers submitted by workers for your tasks will appear here.
                  </p>
                </div>
              ) : (
                <div className="row g-4">
                  {offers.map(offer => (
                    <div className="col-12" key={offer.id}>
                      <div className="card border-0 shadow-sm p-4">
                        <div className="d-flex justify-content-between align-items-start flex-wrap gap-3">
                          <div>
                            <h5 className="fw-bold mb-1">{offer.jobTitle}</h5>
                            <p className="text-secondary mb-0">
                              Offer from {offer.workerName}
                            </p>
                          </div>

                          <span className={`badge ${
                            offer.status === 'Accepted'
                              ? 'bg-success'
                              : offer.status === 'Rejected'
                              ? 'bg-danger'
                              : 'bg-warning text-dark'
                          }`}>
                            {offer.status || 'Pending'}
                          </span>
                        </div>

                        <hr />

                        <p className="mb-2">
                          <strong>Worker Name:</strong> {offer.workerName}
                        </p>

                        <p className="mb-2">
                          <strong>Worker Email:</strong> {offer.workerEmail}
                        </p>

                        <h5 className="mb-3">
                          <strong>Proposed Amount:</strong>{' '}
                          <span style={{ color: '#0F9D6A' }}>
                            PKR {Number(offer.amount).toLocaleString()}
                          </span>
                        </h5>

                        <div
                          className="p-3 rounded mb-3"
                          style={{ background: '#E8F5EE' }}
                        >
                          <strong>Cover Message</strong>
                          <p className="mb-0 mt-2">{offer.message}</p>
                        </div>

                        {(!offer.status || offer.status === 'Pending') && (
                          <div className="d-flex gap-2 flex-wrap">
                            <button
                              type="button"
                              className="btn btn-success"
                              onClick={() => updateOfferStatus(offer.id, 'Accepted')}
                            >
                              <FaCheck className="me-2" /> Accept Offer
                            </button>

                            <button
                              type="button"
                              className="btn btn-outline-danger"
                              onClick={() => updateOfferStatus(offer.id, 'Rejected')}
                            >
                              <FaTimes className="me-2" /> Reject Offer
                            </button>
                          </div>
                        )}

                        {offer.status !== 'Pending' && offer.status && (
                          <p className="text-secondary mb-0">
                            You have {offer.status.toLowerCase()} this offer.
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="dashboard-section" id="workers">
              <h4>Find Skilled Workers</h4>
              <p className="text-secondary">
                Discover suitable people for your next project.
              </p>
              <Link to="/browse-workers" className="btn btn-primary">
                Explore Workers
              </Link>
            </div>

            <div className="dashboard-section" id="profile">
              <h4>My Profile</h4>

              <div className="card border-0 shadow-sm p-4">
                <div className="d-flex align-items-center gap-3 mb-3">
                  <FaUserCircle size={45} style={{ color: '#0F9D6A' }} />
                  <div>
                    <h5 className="mb-1">{clientName}</h5>
                    <p className="text-secondary mb-0">Client Account</p>
                  </div>
                </div>

                <hr />

                <p className="mb-2">
                  <strong>Name:</strong> {clientName}
                </p>

                <p className="mb-0">
                  <strong>Email:</strong> {clientEmail}
                </p>
              </div>
            </div>

          </main>
        </div>
      </div>
    </div>
  );
}

export default ClientDashboard;
