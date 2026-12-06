
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FaMoneyBillWave,
  FaUpload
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

  useEffect(() => {
    if (!currentUser?.email) {
      navigate('/login');
      return;
    }

    loadData();
  }, [currentUser, navigate]);

  function loadData() {
    const allTasks = readStorage('kaamTasks', []);
    const allPayments = readStorage('kaamPayments', []);

    setTasks(
      allTasks.filter(
        task =>
          task.clientEmail?.toLowerCase() ===
            currentUser?.email?.toLowerCase() &&
          task.status === 'Completed' &&
          task.assignedWorkerEmail
      )
    );

    setPayments(
      allPayments.filter(
        payment =>
          payment.clientEmail?.toLowerCase() ===
          currentUser?.email?.toLowerCase()
      )
    );
  }

  const availableTasks = tasks.filter(task => {
    const existingPayment = payments.find(
      payment =>
        String(payment.jobId) === String(task.id) &&
        payment.status !== 'Rejected'
    );

    return !existingPayment;
  });

  const selectedTask = tasks.find(
    task => String(task.id) === String(selectedTaskId)
  );

  function handleReceiptChange(e) {
    const file = e.target.files?.[0];

    setReceipt('');

    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('Please select an image file for the receipt.');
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

  function submitPayment(e) {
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

    const allPayments = readStorage('kaamPayments', []);

    const duplicate = allPayments.find(
      payment =>
        String(payment.jobId) === String(selectedTask.id) &&
        payment.status !== 'Rejected'
    );

    if (duplicate) {
      setError('A payment has already been submitted for this task.');
      loadData();
      return;
    }

    const payment = {
      id: Date.now(),
      jobId: selectedTask.id,
      jobTitle: selectedTask.title || 'KAAM Task',
      clientEmail: currentUser.email,
      clientName: currentUser.name || 'Client',
      workerEmail: selectedTask.assignedWorkerEmail,
      workerName: selectedTask.assignedWorkerName || 'Worker',
      amount: Number(
        selectedTask.agreedAmount || selectedTask.budget || 0
      ),
      method,
      transactionId: transactionId.trim(),
      paymentDate,
      receipt,
      status: 'Submitted',
      workerConfirmed: false,
      adminVerified: false,
      submittedAt: new Date().toISOString()
    };

    if (payment.amount <= 0) {
      setError('The agreed task amount is invalid.');
      return;
    }

    const updatedPayments = [...allPayments, payment];

    try {
      localStorage.setItem(
        'kaamPayments',
        JSON.stringify(updatedPayments)
      );
    } catch {
      setError(
        'Unable to save payment. Please use a smaller receipt image.'
      );
      return;
    }

    // Notify the assigned worker about the submitted payment.
    addNotification({
      recipientEmail: payment.workerEmail,
      title: 'Payment Submitted',
      message: `${payment.clientName} submitted PKR ${payment.amount.toLocaleString()} for "${payment.jobTitle}". Please review and confirm receipt.`,
      type: 'payment'
    });

    setSelectedTaskId('');
    setTransactionId('');
    setMethod('JazzCash');
    setReceipt('');
    setPaymentDate(new Date().toISOString().slice(0, 10));
    setMessage('Payment submitted successfully. Waiting for worker confirmation.');
    loadData();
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
          <FaMoneyBillWave className="me-2" style={{ color: '#0F9D6A' }} />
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
                  <option key={task.id} value={String(task.id)}>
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
                {selectedTask.assignedWorkerName || 'Assigned Worker'}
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
                  accept="image/*"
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
            >
              <FaUpload className="me-2" />
              Submit Payment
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
                <tr key={payment.id}>
                  <td>{payment.jobTitle}</td>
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
