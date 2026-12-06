
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  FaBriefcase,
  FaCheckCircle
} from 'react-icons/fa';

import { addNotification } from '../utils/notifications';

function readStorage(key, fallback = []) {
  try {
    return JSON.parse(
      localStorage.getItem(key) || JSON.stringify(fallback)
    );
  } catch {
    return fallback;
  }
}

function WorkerJobs() {
  const navigate = useNavigate();

  const [jobs, setJobs] = useState([]);
  const [message, setMessage] = useState('');

  function loadJobs() {
    const currentUser = readStorage('kaamCurrentUser', null);

    if (!currentUser?.email) {
      navigate('/login');
      return;
    }

    const allTasks = readStorage('kaamTasks', []);

    const myJobs = allTasks.filter(
      task =>
        task.assignedWorkerEmail?.toLowerCase() ===
          currentUser.email.toLowerCase() &&
        ['In Progress', 'Completed'].includes(task.status)
    );

    setJobs(myJobs);
  }

  useEffect(() => {
    loadJobs();
  }, []);

  function completeJob(jobId) {
    const confirmed = window.confirm(
      'Are you sure you have completed this job?'
    );

    if (!confirmed) return;

    const allTasks = readStorage('kaamTasks', []);

    const selectedJob = allTasks.find(
      task => String(task.id) === String(jobId)
    );

    if (!selectedJob || selectedJob.status !== 'In Progress') {
      setMessage('This job cannot be completed.');
      return;
    }

    const currentUser = readStorage('kaamCurrentUser', null);

    if (
      selectedJob.assignedWorkerEmail?.toLowerCase() !==
      currentUser?.email?.toLowerCase()
    ) {
      setMessage('You are not assigned to this job.');
      return;
    }

    const updatedTasks = allTasks.map(task =>
      String(task.id) === String(jobId)
        ? {
            ...task,
            status: 'Completed',
            completedAt: new Date().toISOString()
          }
        : task
    );

    localStorage.setItem(
      'kaamTasks',
      JSON.stringify(updatedTasks)
    );

    // Notify the client that their task is completed
    addNotification({
      recipientEmail: selectedJob.clientEmail,
      title: 'Task Completed',
      message: `${currentUser.name || 'Worker'} has completed your task "${selectedJob.title}". Please review it.`,
      type: 'task'
    });

    setMessage('Job marked as completed successfully!');
    loadJobs();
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

      {jobs.length === 0 ? (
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
            <div className="col-md-6" key={job.id}>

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
                  {job.clientName || 'Client'}
                </p>

                <p>
                  <strong>Agreed Amount:</strong> PKR{' '}
                  {Number(job.agreedAmount || 0).toLocaleString()}
                </p>

                <p>
                  <strong>Deadline:</strong>{' '}
                  {job.deadline || 'Not specified'}
                </p>

                {job.status === 'In Progress' && (
                  <button
                    className="btn btn-success mt-2"
                    onClick={() => completeJob(job.id)}
                  >
                    <FaCheckCircle className="me-2" />
                    Mark as Completed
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
