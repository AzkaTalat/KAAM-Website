
import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { FaArrowLeft } from 'react-icons/fa';
import { apiRequest } from '../utils/api';
import { addNotification } from '../utils/notifications';

function readStorage(key, fallback = null) {
  try {
    return JSON.parse(
      localStorage.getItem(key) || JSON.stringify(fallback)
    );
  } catch {
    return fallback;
  }
}

function SendOffer() {
  const location = useLocation();
  const navigate = useNavigate();

  const job = location.state?.job;
  const currentUser = readStorage('kaamCurrentUser');

  const [offerData, setOfferData] = useState({
    amount: '',
    message: ''
  });

  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!job) {
    return (
      <div className="container py-5 text-center">
        <h3>Job Not Selected</h3>
        <p className="text-muted">
          Please select a job before sending an offer.
        </p>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => navigate('/browse-jobs')}
        >
          Browse Jobs
        </button>
      </div>
    );
  }

  const handleChange = (e) => {
    setOfferData({
      ...offerData,
      [e.target.name]: e.target.value
    });

    setError('');
    setSuccess('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!currentUser) {
      navigate('/login');
      return;
    }

    if (!currentUser.email) {
      setError('Please log in again.');
      return;
    }

    const amount = Number(offerData.amount);
    const message = offerData.message.trim();

    if (!Number.isFinite(amount) || amount <= 0) {
      setError('Please enter a valid offer amount.');
      return;
    }

    if (message.length < 10) {
      setError('Your cover message must contain at least 10 characters.');
      return;
    }

    if (!job._id) {
      setError('Invalid task. Please go back and select a job again.');
      return;
    }

    try {
      setLoading(true);
      setError('');
      setSuccess('');

      const data = await apiRequest('/offers', {
        method: 'POST',
        body: JSON.stringify({
          taskId: job._id,
          amount,
          message
        })
      });

      setSuccess(data.message || 'Your offer has been submitted successfully!');

      const clientEmail = job.owner?.email;

      if (clientEmail) {
        addNotification({
          recipientEmail: clientEmail,
          title: 'New Offer Received',
          message: `${currentUser.name || 'A worker'} submitted an offer of PKR ${amount.toLocaleString()} for your task "${job.title}".`,
          type: 'offer'
        });
      }

      setOfferData({
        amount: '',
        message: ''
      });

    } catch (err) {
      setError(err.message || 'Unable to submit your offer.');
    } finally {
      setLoading(false);
    }
  };

  const clientName = job.owner?.name || job.clientName || 'Client';

  return (
    <div className="container py-5">

      <div className="mb-4">
        <button
          type="button"
          className="btn btn-outline-secondary"
          onClick={() => navigate('/browse-jobs')}
        >
          <FaArrowLeft className="me-2" />
          Back to Browse Jobs
        </button>
      </div>

      <div className="row justify-content-center">
        <div className="col-lg-8">

          <div className="text-center mb-4">
            <h2 className="fw-bold">Send Your Offer</h2>
            <p className="text-muted">
              Submit your proposal to the client.
            </p>
          </div>

          <div className="card border-0 shadow-sm p-4 mb-4">
            <h5 className="fw-bold">{job.title}</h5>

            <p className="text-muted mb-2">{job.category}</p>

            <p>{job.description}</p>

            <p className="mb-1">
              <strong>Client:</strong> {clientName}
            </p>

            <p className="mb-0">
              <strong>Client Budget:</strong> PKR{' '}
              {Number(job.budget || 0).toLocaleString()}
            </p>
          </div>

          <div className="card border-0 shadow-sm p-4">

            {success && (
              <div className="alert alert-success">
                {success}
              </div>
            )}

            {error && (
              <div className="alert alert-danger">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit}>

              <div className="mb-3">
                <label className="form-label fw-semibold">
                  Your Offer Amount (PKR)
                </label>

                <input
                  type="number"
                  name="amount"
                  className="form-control"
                  placeholder="Enter your price"
                  min="1"
                  step="1"
                  value={offerData.amount}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="mb-4">
                <label className="form-label fw-semibold">
                  Cover Message
                </label>

                <textarea
                  name="message"
                  className="form-control"
                  rows="5"
                  minLength="10"
                  placeholder="Explain why you are suitable for this task..."
                  value={offerData.message}
                  onChange={handleChange}
                  required
                />

                <small className="text-muted">
                  Minimum 10 characters.
                </small>
              </div>

              <button
                type="submit"
                className="btn btn-primary w-100 py-2"
                disabled={loading}
              >
                {loading ? 'Submitting...' : 'Submit Offer'}
              </button>

            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

export default SendOffer;
