
import { useEffect, useState } from 'react';
import {
  FaEdit,
  FaTrash,
  FaSave,
  FaTimes,
  FaCheck,
  FaBan,
  FaArrowLeft,
  FaStar
} from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import ReviewForm from '../components/ReviewForm';

function readStorage(key) {
  try {
    const data = JSON.parse(localStorage.getItem(key) || '[]');
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function ClientTasks() {
  const navigate = useNavigate();

  const currentUser = (() => {
    try {
      return JSON.parse(localStorage.getItem('kaamCurrentUser') || 'null');
    } catch {
      return null;
    }
  })();

  const [tasks, setTasks] = useState([]);
  const [editingTask, setEditingTask] = useState(null);
  const [reviewTask, setReviewTask] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [editForm, setEditForm] = useState({
    title: '',
    category: '',
    description: '',
    budget: '',
    deadline: ''
  });
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!currentUser) {
      navigate('/login');
      return;
    }

    loadTasks();
    setReviews(readStorage('kaamReviews'));
  }, []);

  function loadTasks() {
    const allTasks = readStorage('kaamTasks');

    const myTasks = allTasks.filter(
      task =>
        task.clientEmail?.toLowerCase() === currentUser?.email?.toLowerCase()
    );

    setTasks(myTasks);
  }

  function hasReviewed(taskId) {
    return reviews.some(
      review =>
        String(review.taskId) === String(taskId) &&
        review.clientEmail?.toLowerCase() === currentUser?.email?.toLowerCase()
    );
  }

  function startEditing(task) {
    if (task.status !== 'Open') {
      setMessage('Only open tasks can be edited.');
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

  function handleEditChange(e) {
    setEditForm({
      ...editForm,
      [e.target.name]: e.target.value
    });
  }

  function saveTaskChanges(e) {
    e.preventDefault();

    if (
      !editForm.title.trim() ||
      !editForm.category ||
      !editForm.description.trim() ||
      !editForm.budget ||
      Number(editForm.budget) <= 0
    ) {
      setMessage('Please fill all required fields correctly.');
      return;
    }

    const allTasks = readStorage('kaamTasks');

    const updatedTasks = allTasks.map(task =>
      task.id === editingTask
        ? {
            ...task,
            ...editForm,
            budget: Number(editForm.budget),
            updatedAt: new Date().toISOString()
          }
        : task
    );

    localStorage.setItem('kaamTasks', JSON.stringify(updatedTasks));
    setEditingTask(null);
    setMessage('Task updated successfully!');
    loadTasks();
  }

  function deleteTask(taskId) {
    const confirmed = window.confirm(
      'Are you sure you want to delete this task?'
    );

    if (!confirmed) return;

    const allTasks = readStorage('kaamTasks');
    const updatedTasks = allTasks.filter(task => task.id !== taskId);

    localStorage.setItem('kaamTasks', JSON.stringify(updatedTasks));

    const allOffers = readStorage('kaamOffers');
    const updatedOffers = allOffers.map(offer =>
      offer.jobId === taskId && offer.status === 'Pending'
        ? { ...offer, status: 'Rejected' }
        : offer
    );

    localStorage.setItem('kaamOffers', JSON.stringify(updatedOffers));

    setMessage('Task deleted successfully.');
    loadTasks();
  }

  function updateTaskStatus(taskId, newStatus) {
    const confirmed = window.confirm(
      `Are you sure you want to ${newStatus.toLowerCase()} this task?`
    );

    if (!confirmed) return;

    const allTasks = readStorage('kaamTasks');

    const updatedTasks = allTasks.map(task =>
      task.id === taskId
        ? {
            ...task,
            status: newStatus,
            updatedAt: new Date().toISOString()
          }
        : task
    );

    localStorage.setItem('kaamTasks', JSON.stringify(updatedTasks));

    if (newStatus === 'Cancelled') {
      const allOffers = readStorage('kaamOffers');
      const updatedOffers = allOffers.map(offer =>
        offer.jobId === taskId && offer.status === 'Pending'
          ? { ...offer, status: 'Rejected' }
          : offer
      );

      localStorage.setItem('kaamOffers', JSON.stringify(updatedOffers));
    }

    setMessage(`Task marked as ${newStatus}.`);
    loadTasks();
  }

  function handleReviewSubmitted() {
    setReviews(readStorage('kaamReviews'));
    setReviewTask(null);
    setMessage('Your review has been submitted successfully!');
  }

  return (
    <div className="dashboard-page-content">
      <div className="d-flex align-items-center justify-content-between flex-wrap gap-3 mb-4">
        <div>
          <h2 className="fw-bold mb-1">My Tasks</h2>
          <p className="text-muted mb-0">
            Manage all the tasks you have posted.
          </p>
        </div>

        <button
          className="btn btn-outline-secondary"
          onClick={() => navigate('/client-dashboard')}
        >
          <FaArrowLeft className="me-2" />
          Dashboard
        </button>
      </div>

      {message && (
        <div className="alert alert-info alert-dismissible">
          {message}
          <button
            type="button"
            className="btn-close"
            onClick={() => setMessage('')}
          />
        </div>
      )}

      {editingTask !== null && (
        <div className="dashboard-section mb-4">
          <h5 className="fw-bold mb-3">Edit Task</h5>

          <form onSubmit={saveTaskChanges}>
            <div className="row g-3">
              <div className="col-md-6">
                <label className="form-label">Task Title</label>
                <input
                  className="form-control"
                  name="title"
                  value={editForm.title}
                  onChange={handleEditChange}
                  required
                />
              </div>

              <div className="col-md-6">
                <label className="form-label">Category</label>
                <input
                  className="form-control"
                  name="category"
                  value={editForm.category}
                  onChange={handleEditChange}
                  required
                />
              </div>

              <div className="col-12">
                <label className="form-label">Description</label>
                <textarea
                  className="form-control"
                  rows="3"
                  name="description"
                  value={editForm.description}
                  onChange={handleEditChange}
                  required
                />
              </div>

              <div className="col-md-6">
                <label className="form-label">Budget</label>
                <input
                  type="number"
                  min="1"
                  className="form-control"
                  name="budget"
                  value={editForm.budget}
                  onChange={handleEditChange}
                  required
                />
              </div>

              <div className="col-md-6">
                <label className="form-label">Deadline</label>
                <input
                  type="date"
                  className="form-control"
                  name="deadline"
                  value={editForm.deadline}
                  onChange={handleEditChange}
                />
              </div>

              <div className="col-12 d-flex gap-2">
                <button className="btn btn-success" type="submit">
                  <FaSave className="me-2" />
                  Save Changes
                </button>

                <button
                  className="btn btn-outline-secondary"
                  type="button"
                  onClick={() => setEditingTask(null)}
                >
                  <FaTimes className="me-2" />
                  Cancel
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {reviewTask && (
        <ReviewForm
          task={reviewTask}
          currentUser={currentUser}
          onClose={() => setReviewTask(null)}
          onSubmitted={handleReviewSubmitted}
        />
      )}

      {tasks.length === 0 ? (
        <div className="dashboard-section text-center py-5">
          <h5 className="fw-bold">No Tasks Posted Yet</h5>
          <p className="text-muted">
            Your posted tasks will appear here.
          </p>
          <button
            className="btn btn-success"
            onClick={() => navigate('/post-task')}
          >
            Post Your First Task
          </button>
        </div>
      ) : (
        <div className="dashboard-section">
          <div className="table-responsive">
            <table className="table dashboard-table align-middle">
              <thead>
                <tr>
                  <th>Task</th>
                  <th>Category</th>
                  <th>Budget</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {tasks.map(task => (
                  <tr key={task.id}>
                    <td>
                      <strong>{task.title}</strong>
                      <div className="small text-muted">
                        {task.description}
                      </div>
                      {task.assignedWorkerName && (
                        <div className="small text-muted mt-1">
                          Worker: {task.assignedWorkerName}
                        </div>
                      )}
                    </td>

                    <td>{task.category}</td>
                    <td>Rs. {Number(task.budget).toLocaleString()}</td>

                    <td>
                      <span className="task-status">{task.status}</span>
                    </td>

                    <td>
                      <div className="d-flex flex-wrap gap-2">
                        {task.status === 'Open' && (
                          <>
                            <button
                              className="btn btn-sm btn-outline-success"
                              title="Edit"
                              onClick={() => startEditing(task)}
                            >
                              <FaEdit />
                            </button>

                            <button
                              className="btn btn-sm btn-outline-danger"
                              title="Delete"
                              onClick={() => deleteTask(task.id)}
                            >
                              <FaTrash />
                            </button>
                          </>
                        )}

                        {task.status === 'In Progress' && (
                          <button
                            className="btn btn-sm btn-success"
                            onClick={() => updateTaskStatus(task.id, 'Completed')}
                          >
                            <FaCheck className="me-1" />
                            Complete
                          </button>
                        )}

                        {(task.status === 'Open' || task.status === 'In Progress') && (
                          <button
                            className="btn btn-sm btn-outline-secondary"
                            title="Cancel Task"
                            onClick={() => updateTaskStatus(task.id, 'Cancelled')}
                          >
                            <FaBan />
                          </button>
                        )}

                        {task.status === 'Completed' && task.assignedWorkerEmail && (
                          hasReviewed(task.id) ? (
                            <span className="badge rounded-pill text-bg-success align-self-center">
                              <FaCheck className="me-1" />
                              Reviewed
                            </span>
                          ) : (
                            <button
                              className="btn btn-sm btn-outline-success"
                              onClick={() => setReviewTask(task)}
                            >
                              <FaStar className="me-1" />
                              Rate Worker
                            </button>
                          )
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

export default ClientTasks;
