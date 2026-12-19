
import { useEffect, useState } from 'react';
import {
  FaCheck,
  FaTimes
} from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';

import { apiRequest } from '../utils/api';
import { addNotification } from '../utils/notifications';

function readStorage(key) {
  try {
    return JSON.parse(localStorage.getItem(key) || 'null');
  } catch {
    return null;
  }
}

function ClientOffers() {
  const navigate = useNavigate();

  const currentUser = readStorage('kaamCurrentUser');

  const [offers, setOffers] = useState([]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);

  async function loadOffers() {
    try {
      setError('');

      const data = await apiRequest('/offers/received');

      setOffers(Array.isArray(data.offers) ? data.offers : []);
    } catch (err) {
      setError(err.message || 'Unable to load received offers.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!currentUser?.email) {
      navigate('/login');
      return;
    }

    loadOffers();
  }, [navigate, currentUser?.email]);

  async function updateOfferStatus(offerId, newStatus) {
    const action = newStatus === 'Accepted' ? 'accept' : 'reject';

    const confirmed = window.confirm(
      `Are you sure you want to ${action} this offer?`
    );

    if (!confirmed) return;

    const selectedOffer = offers.find(
      offer => String(offer._id) === String(offerId)
    );

    if (!selectedOffer) {
      setError('Offer not found.');
      return;
    }

    if (selectedOffer.status !== 'Pending') {
      setError('This offer has already been processed.');
      return;
    }

    try {
      setProcessingId(offerId);
      setError('');
      setMessage('');

      const task = selectedOffer.task;
      const taskTitle = task?.title || 'your task';

      // Save pending offers before the backend processes them.
      const otherPendingOffers = offers.filter(
        offer =>
          String(offer.task?._id) === String(task?._id) &&
          String(offer._id) !== String(offerId) &&
          offer.status === 'Pending'
      );

      const data = await apiRequest(`/offers/${offerId}/status`, {
        method: 'PUT',
        body: JSON.stringify({
          status: newStatus
        })
      });

      if (newStatus === 'Accepted') {
        addNotification({
          recipientEmail: selectedOffer.worker?.email,
          title: 'Offer Accepted!',
          message: `Your offer for "${taskTitle}" has been accepted by the client.`,
          type: 'offer'
        });

        otherPendingOffers.forEach(offer => {
          addNotification({
            recipientEmail: offer.worker?.email,
            title: 'Offer Not Selected',
            message: `Your offer for "${taskTitle}" was not selected because the client accepted another worker.`,
            type: 'offer'
          });
        });

        setMessage(
          data.message || 'Offer accepted successfully! Worker has been assigned.'
        );
      } else {
        addNotification({
          recipientEmail: selectedOffer.worker?.email,
          title: 'Offer Rejected',
          message: `Unfortunately, your offer for "${taskTitle}" was rejected by the client.`,
          type: 'offer'
        });

        setMessage(data.message || 'Offer rejected successfully.');
      }

      await loadOffers();

    } catch (err) {
      setError(err.message || 'Unable to update offer status.');
    } finally {
      setProcessingId(null);
    }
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
        <div className="alert alert-success alert-dismissible">
          {message}

          <button
            type="button"
            className="btn-close"
            onClick={() => setMessage('')}
          />
        </div>
      )}

      {error && (
        <div className="alert alert-danger alert-dismissible">
          {error}

          <button
            type="button"
            className="btn-close"
            onClick={() => setError('')}
          />
        </div>
      )}

      {loading ? (
        <div className="dashboard-section text-center py-5">
          <div className="spinner-border text-success" />
          <p className="text-muted mt-3 mb-0">
            Loading received offers...
          </p>
        </div>
      ) : offers.length === 0 ? (
        <div className="dashboard-section text-center py-5">
          <h5 className="fw-bold">No Offers Received Yet</h5>

          <p className="text-muted mb-0">
            When workers submit offers on your tasks, they will appear here.
          </p>
        </div>
      ) : (
        <div className="row g-4">
          {offers.map(offer => (
            <div className="col-12 col-lg-6" key={offer._id}>
              <div className="dashboard-section h-100">

                <div className="d-flex justify-content-between align-items-start gap-2 mb-3">
                  <div>
                    <h5 className="fw-bold mb-1">
                      {offer.task?.title || 'Task'}
                    </h5>

                    <p className="text-muted small mb-0">
                      Offer from {offer.worker?.name || 'Worker'}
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
                  <strong>Worker Email:</strong>{' '}
                  {offer.worker?.email || 'Not available'}
                </p>

                <p className="mb-3">
                  <strong>Message:</strong>
                  <br />
                  {offer.message}
                </p>

                <p className="text-muted small">
                  Submitted:{' '}
                  {offer.createdAt
                    ? new Date(offer.createdAt).toLocaleDateString()
                    : 'Not available'}
                </p>

                {offer.status === 'Pending' && (
                  <div className="d-flex gap-2 mt-3">

                    <button
                      type="button"
                      className="btn btn-success"
                      disabled={processingId !== null}
                      onClick={() =>
                        updateOfferStatus(offer._id, 'Accepted')
                      }
                    >
                      <FaCheck className="me-2" />
                      {processingId === offer._id ? 'Processing...' : 'Accept'}
                    </button>

                    <button
                      type="button"
                      className="btn btn-outline-danger"
                      disabled={processingId !== null}
                      onClick={() =>
                        updateOfferStatus(offer._id, 'Rejected')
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
