
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FaMoneyBillWave,
  FaCheckCircle,
  FaClock
} from 'react-icons/fa';

import { addNotification } from '../utils/notifications';

function readStorage(key, fallback = []) {
  try {
    return JSON.parse(
      localStorage.getItem(key) || JSON.stringify(fallback)
    );
  } catch {
    return fallback;
  }
}

function WorkerPayments() {
  const navigate = useNavigate();

  const [payments, setPayments] = useState([]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  function loadPayments() {
    const currentUser = readStorage('kaamCurrentUser', null);

    if (!currentUser?.email) {
      navigate('/login');
      return;
    }

    const allPayments = readStorage('kaamPayments', []);

    const myPayments = allPayments.filter(
      payment =>
        payment.workerEmail?.toLowerCase() ===
        currentUser.email.toLowerCase()
    );

    setPayments(myPayments);
  }

  useEffect(() => {
    loadPayments();
  }, []);

  function confirmReceived(paymentId) {
    const confirmed = window.confirm(
      'Confirm that you have actually received this payment?'
    );

    if (!confirmed) return;

    const currentUser = readStorage('kaamCurrentUser', null);
    const allPayments = readStorage('kaamPayments', []);

    const selectedPayment = allPayments.find(
      payment => String(payment.id) === String(paymentId)
    );

    if (!selectedPayment) {
      setError('Payment record not found.');
      return;
    }

    if (
      selectedPayment.workerEmail?.toLowerCase() !==
      currentUser?.email?.toLowerCase()
    ) {
      setError('You are not authorized to confirm this payment.');
      return;
    }

    if (selectedPayment.status !== 'Submitted') {
      setError('This payment is not waiting for worker confirmation.');
      return;
    }

    const updatedPayments = allPayments.map(payment =>
      String(payment.id) === String(paymentId)
        ? {
            ...payment,
            workerConfirmed: true,
            workerConfirmedAt: new Date().toISOString(),
            status: 'Worker Confirmed'
          }
        : payment
    );

    localStorage.setItem(
      'kaamPayments',
      JSON.stringify(updatedPayments)
    );

    // Notify client
    addNotification({
      recipientEmail: selectedPayment.clientEmail,
      title: 'Worker Confirmed Payment',
      message: `${currentUser.name || 'Your worker'} confirmed receiving PKR ${Number(selectedPayment.amount || 0).toLocaleString()} for "${selectedPayment.jobTitle}". Payment is waiting for Admin verification.`,
      type: 'payment'
    });

    // Notify admin
    addNotification({
      recipientEmail: 'admin@kaam.com',
      title: 'Payment Awaiting Verification',
      message: `${currentUser.name || 'A worker'} confirmed receiving PKR ${Number(selectedPayment.amount || 0).toLocaleString()} from ${selectedPayment.clientName || 'a client'} for "${selectedPayment.jobTitle}". Please review this payment.`,
      type: 'payment'
    });

    setMessage(
      'Payment receipt confirmed. Client and Admin have been notified.'
    );
    setError('');
    loadPayments();
  }

  function getStatusStyle(status) {
    if (status === 'Verified & Paid') {
      return {
        background: '#E8F5EE',
        color: '#0F9D6A'
      };
    }

    if (status === 'Rejected') {
      return {
        background: '#FEE2E2',
        color: '#DC2626'
      };
    }

    if (status === 'Worker Confirmed') {
      return {
        background: '#DBEAFE',
        color: '#1D4ED8'
      };
    }

    return {
      background: '#FEF3C7',
      color: '#B45309'
    };
  }

  return (
    <div className="container py-5">
      <h2 className="fw-bold">Payment Confirmation</h2>

      <p className="text-secondary">
        Review client payment submissions and confirm money you have actually received.
      </p>

      {message && (
        <div className="alert alert-success">{message}</div>
      )}

      {error && (
        <div className="alert alert-danger">{error}</div>
      )}

      {payments.length === 0 ? (
        <div className="card border-0 shadow-sm p-5 text-center mt-4">
          <FaMoneyBillWave
            size={40}
            className="mx-auto mb-3"
            style={{ color: '#0F9D6A' }}
          />

          <h5>No Payment Submissions Yet</h5>

          <p className="text-secondary mb-0">
            Client payment submissions for your jobs will appear here.
          </p>
        </div>
      ) : (
        <div className="row g-4 mt-2">
          {payments.map(payment => (
            <div className="col-12 col-lg-6" key={payment.id}>
              <div className="card border-0 shadow-sm p-4 h-100">
                <div className="d-flex justify-content-between align-items-start gap-2 mb-3">
                  <h5 className="fw-bold mb-0">
                    {payment.jobTitle || 'KAAM Task'}
                  </h5>

                  <span
                    className="badge"
                    style={{
                      ...getStatusStyle(payment.status),
                      padding: '8px 10px',
                      borderRadius: '20px'
                    }}
                  >
                    {payment.status}
                  </span>
                </div>

                <p className="mb-2">
                  <strong>Client:</strong>{' '}
                  {payment.clientName || 'Client'}
                </p>

                <p className="mb-2">
                  <strong>Amount:</strong> PKR{' '}
                  {Number(payment.amount || 0).toLocaleString()}
                </p>

                <p className="mb-2">
                  <strong>Method:</strong> {payment.method}
                </p>

                <p className="mb-2">
                  <strong>Transaction ID:</strong>{' '}
                  {payment.transactionId}
                </p>

                <p className="mb-3">
                  <strong>Payment Date:</strong>{' '}
                  {payment.paymentDate || 'Not provided'}
                </p>

                {payment.receipt && (
                  <div className="mb-3">
                    <p className="fw-semibold mb-2">
                      Client Receipt
                    </p>

                    <a
                      href={payment.receipt}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <img
                        src={payment.receipt}
                        alt="Client payment receipt"
                        style={{
                          maxWidth: '180px',
                          maxHeight: '140px',
                          objectFit: 'contain',
                          borderRadius: '8px'
                        }}
                      />
                    </a>
                  </div>
                )}

                {payment.status === 'Submitted' && (
                  <button
                    className="btn btn-success mt-auto"
                    onClick={() => confirmReceived(payment.id)}
                  >
                    <FaCheckCircle className="me-2" />
                    Confirm Received
                  </button>
                )}

                {payment.status === 'Worker Confirmed' && (
                  <div className="alert alert-info mt-auto mb-0">
                    <FaClock className="me-2" />
                    You confirmed receipt. Waiting for Admin verification.
                  </div>
                )}

                {payment.status === 'Verified & Paid' && (
                  <div className="alert alert-success mt-auto mb-0">
                    <FaCheckCircle className="me-2" />
                    Payment verified by KAAM Admin.
                  </div>
                )}

                {payment.status === 'Rejected' && (
                  <div className="alert alert-danger mt-auto mb-0">
                    Payment was rejected by KAAM Admin.
                    {payment.adminNote && (
                      <div className="mt-1">
                        <strong>Reason:</strong> {payment.adminNote}
                      </div>
                    )}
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

export default WorkerPayments;
