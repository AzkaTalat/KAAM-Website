
import { useEffect, useState } from 'react';

import {
  FaCheckCircle,
  FaTimesCircle,
  FaEye,
  FaMoneyBillWave,
  FaClock
} from 'react-icons/fa';

import { apiRequest } from '../utils/api';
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

function AdminPayments() {
  const [payments, setPayments] = useState([]);
  const [error, setError] = useState('');
  const [loadingId, setLoadingId] = useState('');

  useEffect(() => {
    loadPayments();
  }, []);

  async function loadPayments() {
    try {
      const data = await apiRequest('/payments/admin/all');
      setPayments(data.payments || []);
      setError('');
    } catch (err) {
      setError(err.message || 'Unable to load payments.');
    }
  }

  async function verifyPayment(payment) {
    if (
      payment.status !== 'Worker Confirmed' ||
      payment.workerConfirmed !== true
    ) {
      alert('Payment can only be verified after worker confirmation.');
      return;
    }

    const taskTitle = payment.task?.title || 'KAAM Task';

    const confirmed = window.confirm(
      `Verify payment of Rs. ${Number(payment.amount).toLocaleString()} for ${taskTitle}?`
    );

    if (!confirmed) return;

    setLoadingId(payment._id);
    setError('');

    try {
      await apiRequest(`/payments/${payment._id}/verify`, {
        method: 'PATCH'
      });

      // Notify client
      if (payment.client?.email) {
        addNotification({
          recipientEmail: payment.client.email,
          title: 'Payment Verified',
          message: `Your payment of PKR ${Number(payment.amount || 0).toLocaleString()} for "${taskTitle}" has been successfully verified by KAAM Admin.`,
          type: 'payment'
        });
      }

      // Notify worker
      if (payment.worker?.email) {
        addNotification({
          recipientEmail: payment.worker.email,
          title: 'Payment Verified',
          message: `The payment of PKR ${Number(payment.amount || 0).toLocaleString()} for "${taskTitle}" has been verified by KAAM Admin. Your earnings have been updated.`,
          type: 'payment'
        });
      }

      alert('Payment successfully verified!');
      await loadPayments();

    } catch (err) {
      setError(err.message || 'Payment verification failed.');
    } finally {
      setLoadingId('');
    }
  }

  async function rejectPayment(payment) {
    if (payment.status !== 'Worker Confirmed') {
      alert('Only worker-confirmed payments can be rejected here.');
      return;
    }

    const reason = window.prompt(
      'Enter the reason for rejecting this payment:'
    );

    if (reason === null) return;

    if (!reason.trim()) {
      alert('Please enter a rejection reason.');
      return;
    }

    const rejectionReason = reason.trim();
    const taskTitle = payment.task?.title || 'KAAM Task';

    setLoadingId(payment._id);
    setError('');

    try {
      await apiRequest(`/payments/${payment._id}/reject`, {
        method: 'PATCH',
        body: JSON.stringify({
          reason: rejectionReason
        })
      });

      // Notify client
      if (payment.client?.email) {
        addNotification({
          recipientEmail: payment.client.email,
          title: 'Payment Rejected',
          message: `Your payment of PKR ${Number(payment.amount || 0).toLocaleString()} for "${taskTitle}" was rejected by KAAM Admin. Reason: ${rejectionReason}`,
          type: 'payment'
        });
      }

      // Notify worker
      if (payment.worker?.email) {
        addNotification({
          recipientEmail: payment.worker.email,
          title: 'Payment Rejected',
          message: `The payment of PKR ${Number(payment.amount || 0).toLocaleString()} for "${taskTitle}" was rejected by KAAM Admin. Reason: ${rejectionReason}`,
          type: 'payment'
        });
      }

      alert('Payment has been rejected.');
      await loadPayments();

    } catch (err) {
      setError(err.message || 'Payment rejection failed.');
    } finally {
      setLoadingId('');
    }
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
        color: '#B91C1C'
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
      color: '#92400E'
    };
  }

  const cardStyle = {
    background: '#FFFFFF',
    border: '1px solid #E2E8F0',
    borderRadius: '14px',
    padding: '20px',
    marginBottom: '18px'
  };

  const buttonStyle = {
    border: 'none',
    borderRadius: '8px',
    padding: '10px 16px',
    cursor: 'pointer',
    fontWeight: '600',
    display: 'inline-flex',
    alignItems: 'center',
    gap: '7px'
  };

  return (
    <div style={{ padding: '24px', color: '#132F3F' }}>
      <div style={{ marginBottom: '25px' }}>
        <h2 style={{ fontWeight: '700' }}>
          Manage Payments
        </h2>

        <p style={{ color: '#64748B' }}>
          Review payment submissions and verify worker-confirmed payments.
        </p>
      </div>

      {error && (
        <div className="alert alert-danger">{error}</div>
      )}

      <div style={cardStyle}>
        <h5 style={{ fontWeight: '700', marginBottom: '15px' }}>
          Payment Overview
        </h5>

        <div style={{ display: 'flex', gap: '25px', flexWrap: 'wrap' }}>
          <div>
            <h3 style={{ color: '#132F3F' }}>{payments.length}</h3>
            <small style={{ color: '#64748B' }}>Total Payments</small>
          </div>

          <div>
            <h3 style={{ color: '#D97706' }}>
              {payments.filter(p => p.status === 'Submitted').length}
            </h3>
            <small style={{ color: '#64748B' }}>Awaiting Worker</small>
          </div>

          <div>
            <h3 style={{ color: '#2563EB' }}>
              {payments.filter(p => p.status === 'Worker Confirmed').length}
            </h3>
            <small style={{ color: '#64748B' }}>Awaiting Admin</small>
          </div>

          <div>
            <h3 style={{ color: '#0F9D6A' }}>
              {payments.filter(p => p.status === 'Verified & Paid').length}
            </h3>
            <small style={{ color: '#64748B' }}>Verified</small>
          </div>

          <div>
            <h3 style={{ color: '#B91C1C' }}>
              {payments.filter(p => p.status === 'Rejected').length}
            </h3>
            <small style={{ color: '#64748B' }}>Rejected</small>
          </div>
        </div>
      </div>

      <h4 style={{ fontWeight: '700', marginBottom: '18px' }}>
        Payment Submissions
      </h4>

      {payments.length === 0 ? (
        <div style={{
          ...cardStyle,
          textAlign: 'center',
          padding: '45px 20px'
        }}>
          <FaMoneyBillWave
            size={35}
            color="#0F9D6A"
            style={{ marginBottom: '12px' }}
          />

          <h5>No Payments Submitted Yet</h5>

          <p style={{ color: '#64748B', marginBottom: 0 }}>
            Client payment submissions will appear here.
          </p>
        </div>
      ) : (
        [...payments].reverse().map(payment => (
          <div key={payment._id} style={cardStyle}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '12px',
                flexWrap: 'wrap',
                marginBottom: '18px'
              }}
            >
              <div>
                <h5 style={{ fontWeight: '700', marginBottom: '5px' }}>
                  {payment.task?.title || 'KAAM Task'}
                </h5>

                <small style={{ color: '#64748B' }}>
                  Payment ID: {payment._id}
                </small>
              </div>

              <span
                style={{
                  ...getStatusStyle(payment.status),
                  padding: '7px 12px',
                  borderRadius: '20px',
                  fontSize: '12px',
                  fontWeight: '700'
                }}
              >
                {payment.status}
              </span>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
                gap: '16px',
                marginBottom: '18px'
              }}
            >
              <div>
                <small style={{ color: '#64748B' }}>Amount</small>
                <h5 style={{ fontWeight: '700', marginTop: '5px' }}>
                  Rs. {Number(payment.amount || 0).toLocaleString()}
                </h5>
              </div>

              <div>
                <small style={{ color: '#64748B' }}>Client</small>
                <p style={{ margin: '5px 0 0' }}>
                  {payment.client?.name || 'Client'}
                </p>
                <small>{payment.client?.email}</small>
              </div>

              <div>
                <small style={{ color: '#64748B' }}>Worker</small>
                <p style={{ margin: '5px 0 0' }}>
                  {payment.worker?.name || 'Worker'}
                </p>
                <small>{payment.worker?.email}</small>
              </div>

              <div>
                <small style={{ color: '#64748B' }}>Payment Method</small>
                <p style={{ margin: '5px 0 0' }}>
                  {payment.method}
                </p>
              </div>

              <div>
                <small style={{ color: '#64748B' }}>Transaction / Reference ID</small>
                <p style={{ margin: '5px 0 0', wordBreak: 'break-word' }}>
                  {payment.transactionId}
                </p>
              </div>

              <div>
                <small style={{ color: '#64748B' }}>Payment Date</small>
                <p style={{ margin: '5px 0 0' }}>
                  {payment.paymentDate
                    ? new Date(payment.paymentDate).toLocaleDateString()
                    : 'Not provided'}
                </p>
              </div>
            </div>

            <div style={{ marginBottom: '16px' }}>
              <small style={{ color: '#64748B' }}>
                Worker Confirmation
              </small>

              <p style={{ margin: '5px 0 0' }}>
                {payment.workerConfirmed ? (
                  <span style={{ color: '#0F9D6A', fontWeight: '600' }}>
                    <FaCheckCircle /> Confirmed by worker
                  </span>
                ) : (
                  <span style={{ color: '#D97706', fontWeight: '600' }}>
                    <FaClock /> Waiting for worker confirmation
                  </span>
                )}
              </p>
            </div>

            {payment.receipt && (
              <div style={{ marginBottom: '18px' }}>
                <p style={{ fontWeight: '600', marginBottom: '8px' }}>
                  Payment Receipt
                </p>

                <a
                  href={payment.receipt}
                  target="_blank"
                  rel="noreferrer"
                  style={{
                    color: '#0F9D6A',
                    textDecoration: 'none',
                    fontWeight: '600'
                  }}
                >
                  <FaEye /> View Receipt
                </a>
              </div>
            )}

            {payment.status === 'Rejected' && payment.adminNote && (
              <div
                style={{
                  background: '#FEE2E2',
                  color: '#991B1B',
                  padding: '12px',
                  borderRadius: '8px',
                  marginBottom: '15px'
                }}
              >
                <strong>Rejection Reason:</strong> {payment.adminNote}
              </div>
            )}

            {payment.status === 'Worker Confirmed' && (
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                <button
                  style={{
                    ...buttonStyle,
                    background: '#0F9D6A',
                    color: '#FFFFFF',
                    opacity: loadingId === payment._id ? 0.6 : 1
                  }}
                  disabled={loadingId === payment._id}
                  onClick={() => verifyPayment(payment)}
                >
                  <FaCheckCircle />
                  {loadingId === payment._id ? 'Processing...' : 'Verify Payment'}
                </button>

                <button
                  style={{
                    ...buttonStyle,
                    background: '#FEE2E2',
                    color: '#B91C1C',
                    opacity: loadingId === payment._id ? 0.6 : 1
                  }}
                  disabled={loadingId === payment._id}
                  onClick={() => rejectPayment(payment)}
                >
                  <FaTimesCircle /> Reject Payment
                </button>
              </div>
            )}

            {payment.status === 'Submitted' && (
              <p style={{ color: '#D97706', marginBottom: 0 }}>
                Waiting for the worker to confirm receipt of payment.
              </p>
            )}

            {payment.status === 'Verified & Paid' && (
              <p style={{ color: '#0F9D6A', marginBottom: 0, fontWeight: '600' }}>
                <FaCheckCircle /> Payment verified successfully.
              </p>
            )}
          </div>
        ))
      )}
    </div>
  );
}

export default AdminPayments;
