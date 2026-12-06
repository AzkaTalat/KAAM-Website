
import { useEffect, useState } from 'react';
import {
  FaCheck,
  FaTimes
} from 'react-icons/fa';
import { useNavigate, useLocation } from 'react-router-dom';
import { addNotification } from '../utils/notifications';

function readStorage(key) {
  try {
    const data = JSON.parse(localStorage.getItem(key) || '[]');
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function ClientOffers() {
  const navigate = useNavigate();
  const location = useLocation();

  const currentUser = (() => {
    try {
      return JSON.parse(
        localStorage.getItem('kaamCurrentUser') || 'null'
      );
    } catch {
      return null;
    }
  })();

  const [offers, setOffers] = useState([]);
  const [message, setMessage] = useState('');

  function loadOffers() {
    const allOffers = readStorage('kaamOffers');

    const currentEmail = String(
      currentUser?.email || ''
    ).trim().toLowerCase();

    const myOffers = allOffers.filter(
      offer =>
        String(offer.clientEmail || '')
          .trim()
          .toLowerCase() === currentEmail
    );

    setOffers(myOffers);
  }

  useEffect(() => {
    if (!currentUser?.email) {
      navigate('/login');
      return;
    }

    loadOffers();
  }, [location.key, currentUser?.email]);

  function updateOfferStatus(offerId, newStatus) {
    const action = newStatus === 'Accepted' ? 'accept' : 'reject';

    const confirmed = window.confirm(
      `Are you sure you want to ${action} this offer?`
    );

    if (!confirmed) return;

    const allOffers = readStorage('kaamOffers');

    const selectedOffer = allOffers.find(
      offer => String(offer.id) === String(offerId)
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
        task => String(task.id) === String(selectedOffer.jobId)
      );

      if (!selectedTask || selectedTask.status !== 'Open') {
        setMessage('This task is no longer available.');
        return;
      }

      const updatedTasks = allTasks.map(task =>
        String(task.id) === String(selectedOffer.jobId)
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
        if (String(offer.id) === String(offerId)) {
          return { ...offer, status: 'Accepted' };
        }

        if (
          String(offer.jobId) === String(selectedOffer.jobId) &&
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

      // Notify the worker whose offer was accepted.
      addNotification({
        recipientEmail: selectedOffer.workerEmail,
        title: 'Offer Accepted!',
        message: `Your offer for "${selectedOffer.jobTitle}" has been accepted by the client. You have been assigned this task.`,
        type: 'offer'
      });

      // Notify other workers whose pending offers were rejected.
      allOffers.forEach(offer => {
        const isOtherPendingOffer =
          String(offer.jobId) === String(selectedOffer.jobId) &&
          String(offer.id) !== String(selectedOffer.id) &&
          offer.status === 'Pending';

        if (isOtherPendingOffer) {
          addNotification({
            recipientEmail: offer.workerEmail,
            title: 'Offer Not Selected',
            message: `Your offer for "${offer.jobTitle}" was not selected because the client accepted another worker.`,
            type: 'offer'
          });
        }
      });

      setMessage(
        'Offer accepted successfully! Worker has been assigned.'
      );
    } else {
      const updatedOffers = allOffers.map(offer =>
        String(offer.id) === String(offerId)
          ? { ...offer, status: 'Rejected' }
          : offer
      );

      localStorage.setItem(
        'kaamOffers',
        JSON.stringify(updatedOffers)
      );

      // Notify the worker about the rejected offer.
      addNotification({
        recipientEmail: selectedOffer.workerEmail,
        title: 'Offer Rejected',
        message: `Unfortunately, your offer for "${selectedOffer.jobTitle}" was rejected by the client.`,
        type: 'offer'
      });

      setMessage('Offer rejected successfully.');
    }

    loadOffers();
  }

  return (
    <div className="dashboard-page-content">

      <div className="mb-4">
        <h2 className="fw-bold mb-1">Received Offers</h2>

        <p className="text-muted mb-0">
          Review offers from workers and choose the right person.
        </p>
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
                  Submitted:{' '}
                  {offer.submittedAt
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
