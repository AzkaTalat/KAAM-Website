
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaBriefcase } from 'react-icons/fa';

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
  const currentUser = readStorage('kaamCurrentUser', null);

  const [jobs, setJobs] = useState([]);

  useEffect(() => {
    if (!currentUser?.email) {
      navigate('/login');
      return;
    }

    const allTasks = readStorage('kaamTasks', []);

    const myJobs = allTasks.filter(
      (task) =>
        task.assignedWorkerEmail?.toLowerCase() ===
          currentUser.email.toLowerCase() &&
        ['In Progress', 'Completed'].includes(task.status)
    );

    setJobs(myJobs);
  }, []);

  return (
    <div className="container py-5">

      <h2 className="fw-bold">My Jobs</h2>

      <p className="text-secondary">
        Manage your assigned work.
      </p>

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
          {jobs.map((job) => (
            <div className="col-md-6" key={job.id}>
              <div className="card border-0 shadow-sm p-4 h-100">

                <div className="d-flex justify-content-between gap-2">
                  <h5 className="fw-bold">{job.title}</h5>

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
                  <strong>Client:</strong> {job.clientName || 'Client'}
                </p>

                <p>
                  <strong>Agreed Amount:</strong> PKR{' '}
                  {Number(job.agreedAmount || 0).toLocaleString()}
                </p>

                <p>
                  <strong>Deadline:</strong>{' '}
                  {job.deadline || 'Not specified'}
                </p>

              </div>
            </div>
          ))}
        </div>
      )}

    </div>
  );
}

export default WorkerJobs;
