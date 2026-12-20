
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  FaBriefcase,
  FaCheckCircle
} from 'react-icons/fa';

import { apiRequest } from '../utils/api';
import { addNotification } from '../utils/notifications';

function WorkerJobs() {
  const navigate = useNavigate();

  const [jobs, setJobs] = useState([]);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [completing, setCompleting] = useState('');

  const currentUser = JSON.parse(
    localStorage.getItem('kaamCurrentUser') || 'null'
  );

  async function loadJobs() {
    try {
      if (!currentUser?.email) {
        navigate('/login');
        return;
      }

      const data = await apiRequest('/tasks/my-jobs');

      setJobs(data.jobs || []);
    } catch (error) {
      setMessage(error.message || 'Failed to load your jobs.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadJobs();
  }, []);

  async function completeJob(jobId) {
    const confirmed = window.confirm(
      'Are you sure you have completed this job?'
    );

    if (!confirmed) return;

    try {
      setCompleting(jobId);
      setMessage('');

      const selectedJob = jobs.find(
        job => job._id === jobId
      );

      if (!selectedJob || selectedJob.status !== 'In Progress') {
        setMessage('This job cannot be completed.');
        return;
      }

      await apiRequest(`/tasks/${jobId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({
          status: 'Completed'
        })
      });

      // Notify the client using existing notification system
      addNotification({
        recipientEmail: selectedJob.owner?.email,
        title: 'Task Completed',
        message: `${currentUser.name || 'Worker'} has completed your task "${selectedJob.title}". Please review it.`,
        type: 'task'
      });

      setMessage('Job marked as completed successfully!');

      await loadJobs();
    } catch (error) {
      setMessage(error.message || 'Failed to complete this job.');
    } finally {
      setCompleting('');
    }
  }

  return (
    <div className="container py-5">

      <h2 className="fw-bold">My Jobs</h2>

      <p className="text-secondary">
        Manage your assigned work.
      </p>

      {message && (
        <div className="alert alert-info">
          {message}
        </div>
      )}

      {loading ? (
        <div className="text-center py-5">
          Loading your jobs...
        </div>
      ) : jobs.length === 0 ? (
        <div className="card border-0 shadow-sm p-5 text-center mt-4">

          <FaBriefcase
            size={40}
            className="mx-auto mb-3"
            style={{ color: '#0F9D6A' }}
          />

          <h5>No Assigned Jobs</h5>

          <p className="text-secondary">
            Your accepted jobs will appear here.
          </p>

          <Link
            to="/browse-jobs"
            className="btn btn-primary mx-auto"
          >
            Browse Jobs
          </Link>

        </div>
      ) : (
        <div className="row g-4 mt-2">

          {jobs.map(job => (
            <div className="col-md-6" key={job._id}>

              <div className="card border-0 shadow-sm p-4 h-100">

                <div className="d-flex justify-content-between gap-2 mb-3">

                  <h5 className="fw-bold">
                    {job.title}
                  </h5>

                  <span
                    className={`task-status ${job.status.toLowerCase().replace(' ', '-')}`}
                  >
                    {job.status}
                  </span>

                </div>

                <p className="text-secondary">
                  {job.description}
                </p>

                <p>
                  <strong>Client:</strong>{' '}
                  {job.owner?.name || 'Client'}
                </p>

                <p>
                  <strong>Agreed Amount:</strong> PKR{' '}
                  {Number(job.agreedAmount || 0).toLocaleString()}
                </p>

                <p>
                  <strong>Deadline:</strong>{' '}
                  {job.deadline
                    ? new Date(job.deadline).toLocaleDateString()
                    : 'Not specified'}
                </p>

                {job.status === 'In Progress' && (
                  <button
                    className="btn btn-success mt-2"
                    onClick={() => completeJob(job._id)}
                    disabled={completing === job._id}
                  >
                    <FaCheckCircle className="me-2" />
                    {completing === job._id
                      ? 'Updating...'
                      : 'Mark as Completed'}
                  </button>
                )}

                {job.status === 'Completed' && (
                  <div className="alert alert-success mt-2 mb-0">
                    <FaCheckCircle className="me-2" />
                    Job Completed Successfully
                  </div>
                )}

              </div>

            </div>
          ))}

        </div>
      )}

    </div>
  );
}

export default WorkerJobs;
