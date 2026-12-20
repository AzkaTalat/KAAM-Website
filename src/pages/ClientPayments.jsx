
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import {
  FaMoneyBillWave,
  FaUpload
} from 'react-icons/fa';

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

function ClientPayments() {
  const navigate = useNavigate();

  const [currentUser] = useState(() =>
    readStorage('kaamCurrentUser', null)
  );

  const [tasks, setTasks] = useState([]);
  const [payments, setPayments] = useState([]);
  const [selectedTaskId, setSelectedTaskId] = useState('');
  const [method, setMethod] = useState('JazzCash');
  const [transactionId, setTransactionId] = useState('');
  const [paymentDate, setPaymentDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [receipt, setReceipt] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!currentUser?.email) {
      navigate('/login');
      return;
    }

    loadData();
  }, [currentUser, navigate]);

  async function loadData() {
    try {
      const [taskData, paymentData] = await Promise.all([
        apiRequest('/tasks/my-tasks'),
        apiRequest('/payments/my-payments')
      ]);

      const allTasks = taskData.tasks || [];
      const allPayments = paymentData.payments || [];

      setTasks(
        allTasks.filter(
          task =>
            task.status === 'Completed' &&
            task.assignedWorker
        )
      );

      setPayments(
        allPayments.filter(
          payment =>
            String(payment.client?._id || payment.client) ===
            String(currentUser?.id)
        )
      );

      setError('');
    } catch (err) {
      setError(err.message || 'Unable to load payment data.');
    }
  }

  const availableTasks = tasks.filter(task => {
    const existingPayment = payments.find(
      payment =>
        String(payment.task?._id || payment.task) ===
          String(task._id) &&
        payment.status !== 'Rejected'
    );

    return !existingPayment;
  });

  const selectedTask = tasks.find(
    task => String(task._id) === String(selectedTaskId)
  );

  function handleReceiptChange(e) {
    const file = e.target.files?.[0];

    setReceipt('');

    if (!file) return;

    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/webp'
    ];

    if (!allowedTypes.includes(file.type)) {
      setError('Please select a JPG, PNG or WEBP receipt image.');
      e.target.value = '';
      return;
    }

    if (file.size > 500 * 1024) {
      setError('Receipt image must be smaller than 500 KB.');
      e.target.value = '';
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      setReceipt(reader.result);
      setError('');
    };

    reader.onerror = () => {
      setError('Unable to read receipt image. Please try again.');
    };

    reader.readAsDataURL(file);
  }

  async function submitPayment(e) {
    e.preventDefault();

    setMessage('');
    setError('');

    if (!selectedTask) {
      setError('Please select a completed task.');
      return;
    }

    if (!transactionId.trim()) {
      setError('Please enter the transaction ID or payment reference.');
      return;
    }

    if (!paymentDate) {
      setError('Please select the payment date.');
      return;
    }

    setLoading(true);

    try {
      const result = await apiRequest('/payments', {
        method: 'POST',
        body: JSON.stringify({
          taskId: selectedTask._id,
          method,
          transactionId: transactionId.trim(),
          paymentDate,
          receipt
        })
      });

      const payment = result.payment;
      const worker = payment.worker;

      // Notify the assigned worker
      if (worker?.email) {
        addNotification({
          recipientEmail: worker.email,
          title: 'Payment Submitted',
          message: `${currentUser.name} submitted PKR ${Number(payment.amount).toLocaleString()} for "${payment.task?.title || selectedTask.title}". Please review and confirm receipt.`,
          type: 'payment'
        });
      }

      setSelectedTaskId('');
      setTransactionId('');
      setMethod('JazzCash');
      setReceipt('');
      setPaymentDate(new Date().toISOString().slice(0, 10));

      setMessage(
        'Payment submitted successfully. Waiting for worker confirmation.'
      );

      await loadData();

    } catch (err) {
      setError(err.message || 'Payment submission failed.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="container py-5">
      <h2 className="fw-bold">My Payments</h2>

      <p className="text-secondary">
        Submit payment details for your completed tasks.
      </p>

      {message && (
        <div className="alert alert-success">{message}</div>
      )}

      {error && (
        <div className="alert alert-danger">{error}</div>
      )}

      <div className="card border-0 shadow-sm p-4 mt-4">
        <h5 className="fw-bold mb-3">
          <FaMoneyBillWave
            className="me-2"
            style={{ color: '#0F9D6A' }}
          />
          Submit a Payment
        </h5>

        {availableTasks.length === 0 ? (
          <p className="text-secondary mb-0">
            No completed tasks are available for payment submission.
            A task must be completed and assigned to a worker first.
          </p>
        ) : (
          <form onSubmit={submitPayment}>
            <div className="mb-3">
              <label className="form-label fw-semibold">
                Select Completed Task
              </label>

              <select
                className="form-select"
                value={selectedTaskId}
                onChange={e => setSelectedTaskId(e.target.value)}
                required
              >
                <option value="">Choose a task</option>

                {availableTasks.map(task => (
                  <option key={task._id} value={String(task._id)}>
                    {task.title} — PKR {Number(
                      task.agreedAmount || task.budget || 0
                    ).toLocaleString()}
                  </option>
                ))}
              </select>
            </div>

            {selectedTask && (
              <div className="alert alert-light border">
                <strong>Worker:</strong>{' '}
                {selectedTask.assignedWorker?.name || 'Assigned Worker'}
                <br />

                <strong>Payment Amount:</strong> PKR{' '}
                {Number(
                  selectedTask.agreedAmount || selectedTask.budget || 0
                ).toLocaleString()}
              </div>
            )}

            <div className="row g-3">
              <div className="col-md-6">
                <label className="form-label fw-semibold">
                  Payment Method
                </label>

                <select
                  className="form-select"
                  value={method}
                  onChange={e => setMethod(e.target.value)}
                >
                  <option>JazzCash</option>
                  <option>Easypaisa</option>
                  <option>Bank Transfer</option>
                  <option>Cash</option>
                </select>
              </div>

              <div className="col-md-6">
                <label className="form-label fw-semibold">
                  Transaction ID / Reference
                </label>

                <input
                  className="form-control"
                  value={transactionId}
                  onChange={e => setTransactionId(e.target.value)}
                  placeholder="Enter transaction reference"
                  required
                />
              </div>

              <div className="col-md-6">
                <label className="form-label fw-semibold">
                  Payment Date
                </label>

                <input
                  type="date"
                  className="form-control"
                  value={paymentDate}
                  max={new Date().toISOString().slice(0, 10)}
                  onChange={e => setPaymentDate(e.target.value)}
                  required
                />
              </div>

              <div className="col-md-6">
                <label className="form-label fw-semibold">
                  Receipt Screenshot (Optional)
                </label>

                <input
                  type="file"
                  className="form-control"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleReceiptChange}
                />

                <small className="text-secondary">
                  Image only, maximum 500 KB.
                </small>
              </div>
            </div>

            {receipt && (
              <div className="mt-3">
                <p className="fw-semibold mb-2">Receipt Preview</p>

                <img
                  src={receipt}
                  alt="Payment receipt preview"
                  style={{
                    maxWidth: '220px',
                    maxHeight: '180px',
                    objectFit: 'contain',
                    borderRadius: '8px'
                  }}
                />
              </div>
            )}

            <button
              type="submit"
              className="btn btn-success mt-4"
              disabled={loading}
            >
              <FaUpload className="me-2" />
              {loading ? 'Submitting...' : 'Submit Payment'}
            </button>
          </form>
        )}
      </div>

      <h4 className="fw-bold mt-5 mb-3">Payment History</h4>

      {payments.length === 0 ? (
        <div className="card border-0 shadow-sm p-4 text-center">
          <p className="text-secondary mb-0">
            You have not submitted any payments yet.
          </p>
        </div>
      ) : (
        <div className="table-responsive">
          <table className="table dashboard-table align-middle">
            <thead>
              <tr>
                <th>Task</th>
                <th>Amount</th>
                <th>Method</th>
                <th>Transaction ID</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {payments.map(payment => (
                <tr key={payment._id}>
                  <td>{payment.task?.title || 'KAAM Task'}</td>
                  <td>PKR {Number(payment.amount).toLocaleString()}</td>
                  <td>{payment.method}</td>
                  <td>{payment.transactionId}</td>
                  <td>{payment.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default ClientPayments;
