
import { useState } from 'react';

import { useLocation, useNavigate } from 'react-router-dom';

import { FaArrowLeft } from 'react-icons/fa';

function readStorage(key, fallback = []) {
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

  const currentUser = readStorage('kaamCurrentUser', null);

  const activeDashboard =
    location.state?.from === '/client-dashboard' ||
    location.state?.from === '/worker-dashboard'
      ? location.state.from
      : currentUser?.activeMode === 'client'
        ? '/client-dashboard'
        : '/worker-dashboard';

  const [offerData, setOfferData] = useState({
    amount: '',
    message: ''
  });

  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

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

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!currentUser) {
      navigate('/login');
      return;
    }

    if (!currentUser.email) {
      setError(
        'Your account information is incomplete. Please log in again.'
      );
      return;
    }

    const amount = Number(offerData.amount);
    const message = offerData.message.trim();

    if (!Number.isFinite(amount) || amount <= 0) {
      setError(
        'Please enter a valid offer amount greater than zero.'
      );
      return;
    }

    if (message.length < 10) {
      setError(
        'Your cover message must contain at least 10 characters.'
      );
      return;
    }

    const tasks = readStorage('kaamTasks', []);

    const latestJob = tasks.find(
      (task) => String(task.id) === String(job.id)
    );

    if (!latestJob || latestJob.status !== 'Open') {
      setError(
        'This task is no longer available. Please browse other jobs.'
      );
      return;
    }

    if (
      latestJob.clientEmail?.toLowerCase() ===
      currentUser.email.toLowerCase()
    ) {
      setError('You cannot send an offer on your own task.');
      return;
    }

    const offers = readStorage('kaamOffers', []);

    const alreadySubmitted = offers.some((offer) => {
      const sameJob =
        String(offer.jobId) === String(job.id);

      const sameWorker =
        offer.workerEmail?.toLowerCase() ===
        currentUser.email.toLowerCase();

      const activeOffer = ['Pending', 'Accepted'].includes(
        offer.status
      );

      return sameJob && sameWorker && activeOffer;
    });

    if (alreadySubmitted) {
      setError(
        'You have already submitted an active offer for this task.'
      );
      return;
    }

    const newOffer = {
      id: Date.now(),
      jobId: latestJob.id,
      jobTitle: latestJob.title,
      clientEmail: latestJob.clientEmail,
      clientName: latestJob.clientName,
      workerName: currentUser.name || 'Worker',
      workerEmail: currentUser.email,
      amount,
      message,
      status: 'Pending',
      submittedAt: new Date().toISOString()
    };

    localStorage.setItem(
      'kaamOffers',
      JSON.stringify([...offers, newOffer])
    );

    setSuccess(
      'Your offer has been submitted successfully!'
    );

    setOfferData({
      amount: '',
      message: ''
    });
  };

  return (
    <div className="container py-5">

      {/* BACK BUTTONS */}
      <div className="d-flex flex-wrap gap-2 mb-4">
        <button
          type="button"
          className="btn btn-outline-secondary"
          onClick={() =>
            navigate('/browse-jobs', {
              state: { from: activeDashboard }
            })
          }
        >
          <FaArrowLeft className="me-2" />
          Back to Browse Jobs
        </button>

        <button
          type="button"
          className="btn btn-outline-secondary"
          onClick={() => navigate(activeDashboard)}
        >
          Back to Dashboard
        </button>
      </div>

      <div className="row justify-content-center">
        <div className="col-lg-8">

          {/* PAGE HEADER */}
          <div className="text-center mb-4">
            <h2 className="fw-bold">Send Your Offer</h2>

            <p className="text-muted">
              Submit your proposal to the client.
            </p>
          </div>

          {/* JOB DETAILS */}
          <div className="card border-0 shadow-sm p-4 mb-4">
            <h5 className="fw-bold">
              {job.title}
            </h5>

            <p className="text-muted mb-2">
              {job.category}
            </p>

            <p>{job.description}</p>

            <p className="mb-1">
              <strong>Client:</strong> {job.clientName}
            </p>

            <p className="mb-0">
              <strong>Client Budget:</strong> PKR{' '}
              {Number(job.budget || 0).toLocaleString()}
            </p>
          </div>

          {/* OFFER FORM */}
          <div className="card border-0 shadow-sm p-4">

            {success && (
              <div className="alert alert-success">
                {success}

                <div className="mt-3">
                  <button
                    type="button"
                    className="btn btn-success"
                    onClick={() =>
                      navigate('/worker-dashboard')
                    }
                  >
                    Go to Worker Dashboard
                  </button>
                </div>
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
              >
                Submit Offer
              </button>

            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

export default SendOffer;
