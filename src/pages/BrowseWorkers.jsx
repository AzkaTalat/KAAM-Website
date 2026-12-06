
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import {
  FaUsers,
  FaSearch,
  FaUserCircle,
  FaEnvelope,
  FaMapMarkerAlt,
  FaInfoCircle,
  FaTools,
  FaAward,
  FaStar
} from 'react-icons/fa';

function BrowseWorkers() {
  const [workers, setWorkers] = useState([]);
  const [search, setSearch] = useState('');
  const [reviews, setReviews] = useState([]);

  const navigate = useNavigate();

  const currentUser = (() => {
    try {
      return JSON.parse(localStorage.getItem('kaamCurrentUser') || 'null');
    } catch {
      return null;
    }
  })();

  useEffect(() => {
    if (!currentUser?.email) {
      navigate('/login');
      return;
    }

    try {
      const storedUsers = JSON.parse(localStorage.getItem('kaamUsers') || '[]');
      const users = Array.isArray(storedUsers) ? storedUsers : [];

      const availableWorkers = users.filter(user => {
        const isCurrentUser =
          user.email?.toLowerCase() === currentUser.email?.toLowerCase();

        const activeMode = user.activeMode || user.role || 'client';

        return !isCurrentUser && activeMode === 'worker';
      });

      setWorkers(availableWorkers);

      const storedReviews = JSON.parse(localStorage.getItem('kaamReviews') || '[]');
      setReviews(Array.isArray(storedReviews) ? storedReviews : []);
    } catch {
      setWorkers([]);
      setReviews([]);
    }
  }, [navigate]);

  function getWorkerRating(email) {
    const workerReviews = reviews.filter(
      review => review.workerEmail?.toLowerCase() === email?.toLowerCase()
    );

    const total = workerReviews.reduce(
      (sum, review) => sum + Number(review.rating || 0),
      0
    );

    return {
      count: workerReviews.length,
      average: workerReviews.length ? total / workerReviews.length : 0
    };
  }

  const filteredWorkers = workers.filter(worker => {
    const skills = Array.isArray(worker.skills)
      ? worker.skills.join(' ')
      : worker.skills || '';

    const searchableText = [
      worker.name,
      worker.email,
      worker.location,
      worker.bio,
      skills,
      worker.experience
    ].join(' ').toLowerCase();

    return searchableText.includes(search.toLowerCase());
  });

  return (
    <div className="container py-5">
      <div className="text-center mb-5">
        <FaUsers size={40} className="mb-3" style={{ color: '#0F9D6A' }} />
        <h2 className="fw-bold">Browse Workers</h2>
        <p className="text-muted">Find skilled workers for your tasks.</p>
      </div>

      <div className="row justify-content-center mb-4">
        <div className="col-md-8">
          <div className="input-group">
            <span className="input-group-text"><FaSearch /></span>
            <input
              type="text"
              className="form-control"
              placeholder="Search by name, email, location or skills..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
        </div>
      </div>

      {filteredWorkers.length === 0 ? (
        <div className="text-center py-5">
          <FaUsers size={45} className="text-muted mb-3" />
          <h5>No Workers Found</h5>
          <p className="text-muted">No available workers match your search.</p>
        </div>
      ) : (
        <div className="row g-4">
          {filteredWorkers.map((worker, index) => {
            const skills = Array.isArray(worker.skills)
              ? worker.skills
              : typeof worker.skills === 'string'
                ? worker.skills.split(',').map(skill => skill.trim()).filter(Boolean)
                : [];

            const rating = getWorkerRating(worker.email);

            return (
              <div className="col-md-6 col-lg-4" key={worker.email || index}>
                <div className="card border-0 shadow-sm rounded-4 h-100 p-4">
                  <div className="text-center">
                    <FaUserCircle
                      size={65}
                      className="mb-3"
                      style={{ color: '#0F9D6A' }}
                    />

                    <h5 className="fw-bold">{worker.name || 'KAAM Worker'}</h5>
                    <p className="text-muted mb-2">Professional KAAM Worker</p>

                    <div className="mb-2">
                      <span className="text-warning">
                        <FaStar className="me-1" />
                        {rating.average.toFixed(1)}
                      </span>
                      <span className="text-muted small ms-2">
                        ({rating.count} {rating.count === 1 ? 'review' : 'reviews'})
                      </span>
                    </div>

                    <div className="small text-muted mb-2">
                      <FaEnvelope className="me-2" />
                      {worker.email}
                    </div>

                    {worker.location && (
                      <div className="small text-muted">
                        <FaMapMarkerAlt className="me-2" />
                        {worker.location}
                      </div>
                    )}
                  </div>

                  <hr />

                  <div className="mb-3">
                    <h6 className="fw-bold">
                      <FaInfoCircle className="me-2" style={{ color: '#0F9D6A' }} />
                      About
                    </h6>
                    <p className="text-muted small mb-0">
                      {worker.bio || 'No profile bio added yet.'}
                    </p>
                  </div>

                  <div className="mb-3">
                    <h6 className="fw-bold">
                      <FaTools className="me-2" style={{ color: '#0F9D6A' }} />
                      Skills
                    </h6>

                    {skills.length > 0 ? (
                      <div className="d-flex flex-wrap gap-2">
                        {skills.map((skill, skillIndex) => (
                          <span
                            key={skillIndex}
                            className="badge rounded-pill"
                            style={{
                              background: '#E8F5EE',
                              color: '#0F9D6A',
                              padding: '8px 12px'
                            }}
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="text-muted small mb-0">Skills not added yet.</p>
                    )}
                  </div>

                  <div className="mt-auto">
                    <h6 className="fw-bold">
                      <FaAward className="me-2" style={{ color: '#0F9D6A' }} />
                      Experience
                    </h6>
                    <p className="text-muted small mb-0">
                      {worker.experience || 'Not specified'}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default BrowseWorkers;
