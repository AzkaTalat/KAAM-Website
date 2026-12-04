
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaFileAlt } from 'react-icons/fa';

function readStorage(key, fallback = []) {
  try {
    return JSON.parse(
      localStorage.getItem(key) || JSON.stringify(fallback)
    );
  } catch {
    return fallback;
  }
}

function WorkerOffers() {
  const navigate = useNavigate();
  const currentUser = readStorage('kaamCurrentUser', null);

  const [offers, setOffers] = useState([]);

  useEffect(() => {
    if (!currentUser?.email) {
      navigate('/login');
      return;
    }

    const allOffers = readStorage('kaamOffers', []);

    const myOffers = allOffers.filter(
      (offer) =>
        offer.workerEmail?.toLowerCase() ===
        currentUser.email.toLowerCase()
    );

    setOffers(myOffers);
  }, []);

  return (
    <div className="container py-5">

      <h2 className="fw-bold">My Offers</h2>

      <p className="text-secondary">
        Track all your submitted job offers.
      </p>

      {offers.length === 0 ? (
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
            className="btn btn-primary mx-auto"
            onClick={() => navigate('/browse-jobs')}
          >
            Browse Jobs
          </button>
        </div>
      ) : (
        <div className="row g-4 mt-2">
          {offers.map((offer) => (
            <div className="col-md-6" key={offer.id}>
              <div className="card border-0 shadow-sm p-4 h-100">

                <div className="d-flex justify-content-between flex-wrap gap-2">
                  <h5 className="fw-bold">
                    {offer.jobTitle}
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
                  {offer.submittedAt
                    ? new Date(offer.submittedAt).toLocaleDateString()
                    : 'Not available'}
                </p>

              </div>
            </div>
          ))}
        </div>
      )}

    </div>
  );
}

export default WorkerOffers;
