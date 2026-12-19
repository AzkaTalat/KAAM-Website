
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaFileAlt } from 'react-icons/fa';
import { apiRequest } from '../utils/api';

function readStorage(key, fallback = null) {
  try {
    return JSON.parse(localStorage.getItem(key) || 'null') || fallback;
  } catch {
    return fallback;
  }
}

function WorkerOffers() {
  const navigate = useNavigate();
  const currentUser = readStorage('kaamCurrentUser');

  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!currentUser?.email) {
      navigate('/login');
      return;
    }

    const fetchOffers = async () => {
      try {
        setLoading(true);
        setError('');

        const data = await apiRequest('/offers/my-offers');
        setOffers(data.offers || []);
      } catch (err) {
        setError(err.message || 'Unable to load your offers.');
      } finally {
        setLoading(false);
      }
    };

    fetchOffers();
  }, []);

  return (
    <div className="container py-5">
      <h2 className="fw-bold">My Offers</h2>

      <p className="text-secondary">
        Track all your submitted job offers.
      </p>

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-success" />
          <p className="text-secondary mt-2">Loading your offers...</p>
        </div>
      ) : error ? (
        <div className="alert alert-danger">
          {error}
          <button
            className="btn btn-sm btn-outline-danger ms-3"
            onClick={() => window.location.reload()}
          >
            Retry
          </button>
        </div>
      ) : offers.length === 0 ? (
        <div className="card border-0 shadow-sm p-5 text-center mt-4">
          <FaFileAlt
            size={40}
            className="mx-auto mb-3"
            style={{ color: '#0F9D6A' }}
          />

          <h5>No Offers Yet</h5>

          <p className="text-secondary">
            Offers you submit will appear here.
          </p>

          <button
            className="btn btn-success mx-auto"
            onClick={() => navigate('/browse-jobs')}
          >
            Browse Jobs
          </button>
        </div>
      ) : (
        <div className="row g-4 mt-2">
          {offers.map((offer) => (
            <div className="col-md-6" key={offer._id}>
              <div className="card border-0 shadow-sm p-4 h-100">
                <div className="d-flex justify-content-between flex-wrap gap-2">
                  <h5 className="fw-bold">
                    {offer.task?.title || 'Task'}
                  </h5>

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

                <h4 className="mt-3" style={{ color: '#0F9D6A' }}>
                  PKR {Number(offer.amount || 0).toLocaleString()}
                </h4>

                <p className="text-secondary">
                  {offer.message}
                </p>

                <p className="mb-0">
                  <strong>Submitted:</strong>{' '}
                  {offer.createdAt
                    ? new Date(offer.createdAt).toLocaleDateString()
                    : 'Not available'}
                </p>

                {offer.task?.status && (
                  <p className="mt-2 mb-0">
                    <strong>Task Status:</strong>{' '}
                    {offer.task.status}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default WorkerOffers;
