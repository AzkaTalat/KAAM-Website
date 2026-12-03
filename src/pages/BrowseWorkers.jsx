import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FaUsers,
  FaSearch,
  FaUserCircle,
  FaEnvelope
} from 'react-icons/fa';

function BrowseWorkers() {
  const [workers, setWorkers] = useState([]);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const currentUser = JSON.parse(
      localStorage.getItem('kaamCurrentUser') || 'null'
    );

    const users = JSON.parse(
      localStorage.getItem('kaamUsers') || '[]'
    );

    const availableWorkers = users.filter(
      (user) =>
        user.email?.toLowerCase() !==
        currentUser?.email?.toLowerCase()
    );

    setWorkers(availableWorkers);
  }, []);

  const filteredWorkers = workers.filter((worker) => {
    const name = worker.name || '';
    const email = worker.email || '';

    return (
      name.toLowerCase().includes(search.toLowerCase()) ||
      email.toLowerCase().includes(search.toLowerCase())
    );
  });

  return (
    <div className="container py-5">
      <div className="text-center mb-5">
        <FaUsers size={40} className="mb-3" />

        <h2 className="fw-bold">Browse Workers</h2>

        <p className="text-muted">
          Find registered KAAM members for your tasks.
        </p>
      </div>

      <div className="row justify-content-center mb-4">
        <div className="col-md-8">
          <div className="input-group">
            <span className="input-group-text">
              <FaSearch />
            </span>

            <input
              type="text"
              className="form-control"
              placeholder="Search by name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
      </div>

      {filteredWorkers.length === 0 ? (
        <div className="text-center py-5">
          <FaUsers size={45} className="text-muted mb-3" />

          <h5>No Workers Found</h5>

          <p className="text-muted">
            No registered members match your search.
          </p>

          <Link
            to="/client-dashboard"
            className="btn btn-primary mt-2"
          >
            Back to Dashboard
          </Link>
        </div>
      ) : (
        <div className="row g-4">
          {filteredWorkers.map((worker, index) => (
            <div className="col-md-6 col-lg-4" key={worker.email || index}>
              <div className="card border-0 shadow-sm h-100 p-4">
                <div className="text-center">
                  <FaUserCircle
                    size={65}
                    className="mb-3"
                  />

                  <h5 className="fw-bold">
                    {worker.name || 'KAAM Member'}
                  </h5>

                  <p className="text-muted mb-2">
                    Registered KAAM User
                  </p>

                  <div className="small text-muted">
                    <FaEnvelope className="me-2" />
                    {worker.email}
                  </div>
                </div>

                <hr />

                <p className="text-muted small text-center">
                  Worker profile details can be added
                  when the profile module is implemented.
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default BrowseWorkers;