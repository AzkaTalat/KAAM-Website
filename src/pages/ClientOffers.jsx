
import { useEffect, useState } from 'react';
import {
  FaCheck,
  FaTimes,
  FaArrowLeft
} from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';

function readStorage(key) {
  try {
    return JSON.parse(localStorage.getItem(key)) || [];
  } catch {
    return [];
  }
}

function ClientOffers() {
  const navigate = useNavigate();

  const currentUser = JSON.parse(
    localStorage.getItem('kaamCurrentUser') || 'null'
  );

  const [offers, setOffers] = useState([]);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!currentUser) {
      navigate('/login');
      return;
    }

    loadOffers();
  }, []);

  function loadOffers() {
    const allOffers = readStorage('kaamOffers');

    const myOffers = allOffers.filter(
      offer => offer.clientEmail === currentUser?.email
    );

    setOffers(myOffers);
  }

  function updateOfferStatus(offerId, newStatus) {
    const action = newStatus === 'Accepted' ? 'accept' : 'reject';

    const confirmed = window.confirm(
      `Are you sure you want to ${action} this offer?`
    );

    if (!confirmed) return;

    const allOffers = readStorage('kaamOffers');

    const selectedOffer = allOffers.find(
      offer => offer.id === offerId
    );

    if (!selectedOffer) {
      setMessage('Offer not found.');
      return;
    }

    if (selectedOffer.status !== 'Pending') {
      setMessage('This offer has already been processed.');
      return;
    }

    if (newStatus === 'Accepted') {
      const allTasks = readStorage('kaamTasks');

      const selectedTask = allTasks.find(
        task => task.id === selectedOffer.jobId
      );

      if (!selectedTask || selectedTask.status !== 'Open') {
        setMessage('This task is no longer available.');
        return;
      }

      const updatedTasks = allTasks.map(task =>
        task.id === selectedOffer.jobId
          ? {
              ...task,
              status: 'In Progress',
              assignedWorkerEmail: selectedOffer.workerEmail,
              assignedWorkerName: selectedOffer.workerName,
              acceptedOfferId: selectedOffer.id,
              agreedAmount: Number(selectedOffer.amount),
              updatedAt: new Date().toISOString()
            }
          : task
      );

      localStorage.setItem(
        'kaamTasks',
        JSON.stringify(updatedTasks)
      );

      const updatedOffers = allOffers.map(offer => {
        if (offer.id === offerId) {
          return { ...offer, status: 'Accepted' };
        }

        if (
          offer.jobId === selectedOffer.jobId &&
          offer.status === 'Pending'
        ) {
          return { ...offer, status: 'Rejected' };
        }

        return offer;
      });

      localStorage.setItem(
        'kaamOffers',
        JSON.stringify(updatedOffers)
      );

      setMessage('Offer accepted successfully! Worker has been assigned.');
    } else {
      const updatedOffers = allOffers.map(offer =>
        offer.id === offerId
          ? { ...offer, status: 'Rejected' }
          : offer
      );

      localStorage.setItem(
        'kaamOffers',
        JSON.stringify(updatedOffers)
      );

      setMessage('Offer rejected successfully.');
    }

    loadOffers();
  }

  return (
    <div className="dashboard-page-content">
      <div className="d-flex align-items-center justify-content-between flex-wrap gap-3 mb-4">
        <div>
          <h2 className="fw-bold mb-1">Received Offers</h2>
          <p className="text-muted mb-0">
            Review offers from workers and choose the right person.
          </p>
        </div>

        <button
          className="btn btn-outline-secondary"
          onClick={() => navigate('/client-dashboard')}
        >
          <FaArrowLeft className="me-2" />
          Dashboard
        </button>
      </div>

      {message && (
        <div className="alert alert-info alert-dismissible">
          {message}
          <button
            type="button"
            className="btn-close"
            onClick={() => setMessage('')}
          />
        </div>
      )}

      {offers.length === 0 ? (
        <div className="dashboard-section text-center py-5">
          <h5 className="fw-bold">No Offers Received Yet</h5>
          <p className="text-muted mb-0">
            When workers submit offers on your tasks, they will appear here.
          </p>
        </div>
      ) : (
        <div className="row g-4">
          {offers.map(offer => (
            <div className="col-12 col-lg-6" key={offer.id}>
              <div className="dashboard-section h-100">
                <div className="d-flex justify-content-between align-items-start gap-2 mb-3">
                  <div>
                    <h5 className="fw-bold mb-1">
                      {offer.jobTitle}
                    </h5>
                    <p className="text-muted small mb-0">
                      Offer from {offer.workerName}
                    </p>
                  </div>

                  <span className="task-status">
                    {offer.status}
                  </span>
                </div>

                <h4 className="fw-bold mb-3">
                  Rs. {Number(offer.amount).toLocaleString()}
                </h4>

                <p className="mb-2">
                  <strong>Worker Email:</strong> {offer.workerEmail}
                </p>

                <p className="mb-3">
                  <strong>Message:</strong>
                  <br />
                  {offer.message}
                </p>

                <p className="text-muted small">
                  Submitted: {offer.submittedAt
                    ? new Date(offer.submittedAt).toLocaleDateString()
                    : 'Not available'}
                </p>

                {offer.status === 'Pending' && (
                  <div className="d-flex gap-2 mt-3">
                    <button
                      className="btn btn-success"
                      onClick={() =>
                        updateOfferStatus(offer.id, 'Accepted')
                      }
                    >
                      <FaCheck className="me-2" />
                      Accept
                    </button>

                    <button
                      className="btn btn-outline-danger"
                      onClick={() =>
                        updateOfferStatus(offer.id, 'Rejected')
                      }
                    >
                      <FaTimes className="me-2" />
                      Reject
                    </button>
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

export default ClientOffers;
