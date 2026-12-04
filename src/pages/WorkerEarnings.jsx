
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaMoneyBillWave, FaCheckCircle } from 'react-icons/fa';

function readStorage(key, fallback = []) {
  try {
    return JSON.parse(
      localStorage.getItem(key) || JSON.stringify(fallback)
    );
  } catch {
    return fallback;
  }
}

function WorkerEarnings() {
  const navigate = useNavigate();

  const [verifiedPayments, setVerifiedPayments] = useState([]);

  useEffect(() => {
    const currentUser = readStorage('kaamCurrentUser', null);

    if (!currentUser?.email) {
      navigate('/login');
      return;
    }

    const allPayments = readStorage('kaamPayments', []);

    const myVerifiedPayments = allPayments.filter(
      payment =>
        payment.workerEmail?.toLowerCase() ===
          currentUser.email.toLowerCase() &&
        payment.status === 'Verified & Paid' &&
        payment.workerConfirmed === true &&
        payment.adminVerified === true
    );

    setVerifiedPayments(myVerifiedPayments);
  }, [navigate]);

  const totalEarnings = verifiedPayments.reduce(
    (total, payment) =>
      total + Number(payment.amount || 0),
    0
  );

  return (
    <div className="container py-5">
      <h2 className="fw-bold">My Earnings</h2>

      <p className="text-secondary">
        Your earnings from payments verified by KAAM Admin.
      </p>

      {/* TOTAL VERIFIED EARNINGS */}
      <div className="card border-0 shadow-sm p-4 mt-4">
        <div className="d-flex align-items-center gap-3">
          <div
            className="p-3 rounded-circle"
            style={{
              background: '#E8F5EE',
              color: '#0F9D6A'
            }}
          >
            <FaMoneyBillWave size={28} />
          </div>

          <div>
            <p className="text-secondary mb-1">
              Total Verified Earnings
            </p>

            <h2 className="fw-bold mb-0">
              PKR {totalEarnings.toLocaleString()}
            </h2>
          </div>
        </div>
      </div>

      {/* VERIFIED PAYMENTS */}
      <h4 className="fw-bold mt-5 mb-3">
        Verified Payments
      </h4>

      {verifiedPayments.length === 0 ? (
        <div className="card border-0 shadow-sm p-4 text-center">
          <FaMoneyBillWave
            size={32}
            className="mx-auto mb-3"
            style={{ color: '#94A3B8' }}
          />

          <p className="text-secondary mb-0">
            No verified payments yet. Your earnings will appear
            here after worker confirmation and admin verification.
          </p>
        </div>
      ) : (
        <div className="table-responsive">
          <table className="table dashboard-table align-middle">
            <thead>
              <tr>
                <th>Job Title</th>
                <th>Client</th>
                <th>Verified Amount</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {verifiedPayments.map((payment, index) => (
                <tr key={payment.id || index}>
                  <td>{payment.jobTitle || 'Job'}</td>

                  <td>{payment.clientName || 'Client'}</td>

                  <td>
                    PKR {Number(payment.amount || 0).toLocaleString()}
                  </td>

                  <td>
                    <span className="task-status completed">
                      <FaCheckCircle className="me-1" />
                      Verified & Paid
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default WorkerEarnings;
