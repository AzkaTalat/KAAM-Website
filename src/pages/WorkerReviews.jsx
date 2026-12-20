
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FaStar,
  FaArrowLeft,
  FaCommentAlt
} from 'react-icons/fa';

import { apiRequest } from '../utils/api';

function WorkerReviews() {
  const navigate = useNavigate();

  const [reviews, setReviews] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [averageRating, setAverageRating] = useState(0);
  const [totalReviews, setTotalReviews] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const user = JSON.parse(
      localStorage.getItem('kaamCurrentUser') || 'null'
    );

    if (!user) {
      navigate('/login');
      return;
    }

    setCurrentUser(user);

    async function loadReviews() {
      try {
        const data = await apiRequest('/reviews/my-reviews');

        setReviews(data.reviews || []);
        setAverageRating(data.averageRating || 0);
        setTotalReviews(data.totalReviews || 0);
      } catch (err) {
        setError(err.message || 'Failed to load reviews.');
      } finally {
        setLoading(false);
      }
    }

    loadReviews();
  }, [navigate]);

  if (!currentUser) return null;

  return (
    <div className="dashboard-page-content">
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
        <div>
          <h2 className="fw-bold mb-1">My Reviews</h2>
          <p className="text-muted mb-0">
            Feedback clients have shared about your work.
          </p>
        </div>

        <button
          className="btn btn-outline-secondary"
          onClick={() => navigate('/worker-dashboard')}
        >
          <FaArrowLeft className="me-2" />
          Dashboard
        </button>
      </div>

      {error && (
        <div className="alert alert-danger">{error}</div>
      )}

      <div className="dashboard-section mb-4">
        <div className="row align-items-center g-3">
          <div className="col-md-4">
            <p className="text-muted mb-1">Average Rating</p>
            <h2 className="fw-bold mb-0">
              {averageRating.toFixed(1)}{' '}
              <FaStar style={{ color: '#F5B301' }} />
            </h2>
          </div>

          <div className="col-md-4">
            <p className="text-muted mb-1">Total Reviews</p>
            <h2 className="fw-bold mb-0">{totalReviews}</h2>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="dashboard-section text-center py-5">
          Loading reviews...
        </div>
      ) : reviews.length === 0 ? (
        <div className="dashboard-section text-center py-5">
          <FaCommentAlt size={38} className="text-muted mb-3" />
          <h5 className="fw-bold">No Reviews Yet</h5>
          <p className="text-muted mb-0">
            Once clients review your completed work, their feedback will appear here.
          </p>
        </div>
      ) : (
        <div className="row g-3">
          {reviews.map(review => (
            <div className="col-12" key={review._id}>
              <div className="dashboard-section">
                <div className="d-flex justify-content-between flex-wrap gap-2">
                  <div>
                    <h5 className="fw-bold mb-1">
                      {review.task?.title || 'Completed Task'}
                    </h5>

                    <p className="text-muted small mb-2">
                      From {review.client?.name || 'KAAM Client'}
                    </p>
                  </div>

                  <div className="text-warning">
                    {Array.from({ length: 5 }, (_, index) => (
                      <FaStar
                        key={index}
                        style={{
                          color: index < Number(review.rating)
                            ? '#F5B301'
                            : '#CBD5E1'
                        }}
                      />
                    ))}

                    <span className="text-muted small ms-2">
                      {review.rating}/5
                    </span>
                  </div>
                </div>

                <p className="mb-2">{review.comment}</p>

                <small className="text-muted">
                  {new Date(review.createdAt).toLocaleDateString()}
                </small>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default WorkerReviews;
