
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
import { apiRequest } from '../utils/api';

function ClientTasks() {
  const navigate = useNavigate();

  const [currentUser] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem('kaamCurrentUser') || 'null'
      );
    } catch {
      return null;
    }
  });

  const [tasks, setTasks] = useState([]);
  const [editingTask, setEditingTask] = useState(null);
  const [reviewTask, setReviewTask] = useState(null);
  const [reviewedTasks, setReviewedTasks] = useState([]);
  const [editForm, setEditForm] = useState({
    title: '',
    category: '',
    description: '',
    budget: '',
    deadline: ''
  });
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!currentUser) {
      navigate('/login');
      return;
    }

    loadTasks();
  }, []);

  async function loadTasks() {
    try {
      const data = await apiRequest('/tasks/my-tasks');
      const myTasks = data.tasks || [];

      setTasks(myTasks);

      // Check which completed tasks have already been reviewed
      const completedTasks = myTasks.filter(
        task => task.status === 'Completed' && task.assignedWorker
      );

      const reviewResults = await Promise.all(
        completedTasks.map(async task => {
          try {
            const result = await apiRequest(
              `/reviews/task/${task._id}`
            );

            return result.reviewed ? task._id : null;
          } catch {
            return null;
          }
        })
      );

      setReviewedTasks(reviewResults.filter(Boolean));
    } catch (error) {
      setMessage(error.message || 'Failed to load tasks.');
    } finally {
      setLoading(false);
    }
  }

  function hasReviewed(taskId) {
    return reviewedTasks.includes(taskId);
  }

  function startEditing(task) {
    if (task.status !== 'Open') {
      setMessage('Only open tasks can be edited.');
      return;
    }

    setEditingTask(task._id);

    setEditForm({
      title: task.title || '',
      category: task.category || '',
      description: task.description || '',
      budget: task.budget || '',
      deadline: task.deadline
        ? new Date(task.deadline).toISOString().slice(0, 10)
        : ''
    });

    setMessage('');
  }

  function handleEditChange(e) {
    setEditForm({
      ...editForm,
      [e.target.name]: e.target.value
    });
  }

  async function saveTaskChanges(e) {
    e.preventDefault();

    if (
      !editForm.title.trim() ||
      !editForm.category.trim() ||
      !editForm.description.trim() ||
      !editForm.budget ||
      Number(editForm.budget) <= 0
    ) {
      setMessage('Please fill all required fields correctly.');
      return;
    }

    try {
      setSaving(true);

      await apiRequest(`/tasks/${editingTask}`, {
        method: 'PUT',
        body: JSON.stringify({
          ...editForm,
          budget: Number(editForm.budget)
        })
      });

      setEditingTask(null);
      setMessage('Task updated successfully!');
      await loadTasks();
    } catch (error) {
      setMessage(error.message || 'Failed to update task.');
    } finally {
      setSaving(false);
    }
  }

  async function deleteTask(taskId) {
    const confirmed = window.confirm(
      'Are you sure you want to delete this task?'
    );

    if (!confirmed) return;

    try {
      await apiRequest(`/tasks/${taskId}`, {
        method: 'DELETE'
      });

      setMessage('Task deleted successfully.');
      await loadTasks();
    } catch (error) {
      setMessage(error.message || 'Failed to delete task.');
    }
  }

  async function updateTaskStatus(taskId, newStatus) {
    const confirmed = window.confirm(
      `Are you sure you want to ${newStatus.toLowerCase()} this task?`
    );

    if (!confirmed) return;

    try {
      await apiRequest(`/tasks/${taskId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({
          status: newStatus
        })
      });

      setMessage(`Task marked as ${newStatus}.`);
      await loadTasks();
    } catch (error) {
      setMessage(error.message || 'Failed to update task status.');
    }
  }

  async function handleReviewSubmitted() {
    setReviewTask(null);
    setMessage('Your review has been submitted successfully!');
    await loadTasks();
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
                <button
                  className="btn btn-success"
                  type="submit"
                  disabled={saving}
                >
                  <FaSave className="me-2" />
                  {saving ? 'Saving...' : 'Save Changes'}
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

      {loading ? (
        <div className="dashboard-section text-center py-5">
          Loading your tasks...
        </div>
      ) : tasks.length === 0 ? (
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
                  <tr key={task._id}>

                    <td>
                      <strong>{task.title}</strong>

                      <div className="small text-muted">
                        {task.description}
                      </div>

                      {task.assignedWorker && (
                        <div className="small text-muted mt-1">
                          Worker: {task.assignedWorker.name}
                        </div>
                      )}
                    </td>

                    <td>{task.category}</td>

                    <td>
                      Rs. {Number(task.budget).toLocaleString()}
                    </td>

                    <td>
                      <span className="task-status">
                        {task.status}
                      </span>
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
                              onClick={() => deleteTask(task._id)}
                            >
                              <FaTrash />
                            </button>
                          </>
                        )}

                        {(task.status === 'Open' ||
                          task.status === 'In Progress') && (
                          <button
                            className="btn btn-sm btn-outline-secondary"
                            title="Cancel Task"
                            onClick={() =>
                              updateTaskStatus(task._id, 'Cancelled')
                            }
                          >
                            <FaBan />
                          </button>
                        )}

                        {task.status === 'Completed' &&
                          task.assignedWorker && (
                            hasReviewed(task._id) ? (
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
