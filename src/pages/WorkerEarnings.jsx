
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaMoneyBillWave } from 'react-icons/fa';

function readStorage(key, fallback = []) {
  try {
    return JSON.parse(
      localStorage.getItem(key) || JSON.stringify(fallback)
    );
  } catch {
    return fallback;
  }
}

function WorkerEarnings() {
  const navigate = useNavigate();
  const currentUser = readStorage('kaamCurrentUser', null);

  const [completedJobs, setCompletedJobs] = useState([]);

  useEffect(() => {
    if (!currentUser?.email) {
      navigate('/login');
      return;
    }

    const allTasks = readStorage('kaamTasks', []);

    const completed = allTasks.filter(
      (task) =>
        task.assignedWorkerEmail?.toLowerCase() ===
          currentUser.email.toLowerCase() &&
        task.status === 'Completed'
    );

    setCompletedJobs(completed);
  }, []);

  const totalEarnings = completedJobs.reduce(
    (total, job) =>
      total + Number(job.agreedAmount || 0),
    0
  );

  return (
    <div className="container py-5">

      <h2 className="fw-bold">My Earnings</h2>

      <p className="text-secondary">
        Your earnings from completed jobs.
      </p>

      {/* TOTAL EARNINGS */}
      <div className="card border-0 shadow-sm p-4 mt-4">
        <div className="d-flex align-items-center gap-3">

          <div
            className="p-3 rounded-circle"
            style={{
              background: '#E8F5EE',
              color: '#0F9D6A'
            }}
          >
            <FaMoneyBillWave size={28} />
          </div>

          <div>
            <p className="text-secondary mb-1">
              Total Earnings
            </p>

            <h2 className="fw-bold mb-0">
              PKR {totalEarnings.toLocaleString()}
            </h2>
          </div>

        </div>
      </div>

      {/* COMPLETED JOBS */}
      <h4 className="fw-bold mt-5 mb-3">
        Completed Jobs
      </h4>

      {completedJobs.length === 0 ? (
        <div className="card border-0 shadow-sm p-4 text-center">
          <p className="text-secondary mb-0">
            No completed jobs yet. Your earnings will appear
            here after job completion.
          </p>
        </div>
      ) : (
        <div className="table-responsive">
          <table className="table dashboard-table">

            <thead>
              <tr>
                <th>Job Title</th>
                <th>Client</th>
                <th>Completed Amount</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {completedJobs.map((job) => (
                <tr key={job.id}>
                  <td>{job.title}</td>

                  <td>{job.clientName || 'Client'}</td>

                  <td>
                    PKR {Number(job.agreedAmount || 0).toLocaleString()}
                  </td>

                  <td>
                    <span className="task-status completed">
                      Completed
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>

          </table>
        </div>
      )}

    </div>
  );
}

export default WorkerEarnings;
