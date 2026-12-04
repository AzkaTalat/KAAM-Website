
import { useEffect, useState } from 'react';
import {
  FaUsers,
  FaClipboardList,
  FaMoneyBillWave,
  FaCheckCircle,
  FaClock
} from 'react-icons/fa';

function AdminDashboard() {
  const [stats, setStats] = useState({
    users: 0,
    tasks: 0,
    payments: 0,
    verified: 0,
    pending: 0
  });

  useEffect(() => {
    const users = JSON.parse(localStorage.getItem('kaamUsers') || '[]');
    const tasks = JSON.parse(localStorage.getItem('kaamTasks') || '[]');
    const payments = JSON.parse(localStorage.getItem('kaamPayments') || '[]');

    setStats({
      users: users.length,
      tasks: tasks.length,
      payments: payments.length,
      verified: payments.filter(
        payment => payment.status === 'Verified & Paid'
      ).length,
      pending: payments.filter(
        payment =>
          payment.status === 'Submitted' ||
          payment.status === 'Worker Confirmed'
      ).length
    });
  }, []);

  const cards = [
    {
      title: 'Total Users',
      value: stats.users,
      icon: <FaUsers />,
      color: '#132F3F'
    },
    {
      title: 'Total Tasks',
      value: stats.tasks,
      icon: <FaClipboardList />,
      color: '#0F9D6A'
    },
    {
      title: 'Submitted Payments',
      value: stats.payments,
      icon: <FaMoneyBillWave />,
      color: '#64748B'
    },
    {
      title: 'Verified Payments',
      value: stats.verified,
      icon: <FaCheckCircle />,
      color: '#0F9D6A'
    },
    {
      title: 'Pending Payments',
      value: stats.pending,
      icon: <FaClock />,
      color: '#D97706'
    }
  ];

  return (
    <div className="container-fluid py-4">
      <div className="mb-4">
        <h2 style={{ color: '#132F3F', fontWeight: 700 }}>
          Admin Dashboard
        </h2>
        <p style={{ color: '#64748B' }}>
          Welcome to the KAAM administration panel.
          Monitor users, tasks and payments.
        </p>
      </div>

      <div className="row g-4">
        {cards.map((card, index) => (
          <div className="col-12 col-sm-6 col-xl-4" key={index}>
            <div
              className="card h-100 border-0 shadow-sm"
              style={{ borderRadius: '14px' }}
            >
              <div className="card-body d-flex align-items-center gap-3 p-4">
                <div
                  style={{
                    width: '52px',
                    height: '52px',
                    borderRadius: '12px',
                    backgroundColor: '#E8F5EE',
                    color: card.color,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '22px'
                  }}
                >
                  {card.icon}
                </div>

                <div>
                  <h3 style={{ color: '#132F3F', fontWeight: 700, margin: 0 }}>
                    {card.value}
                  </h3>
                  <p style={{ color: '#64748B', margin: 0 }}>
                    {card.title}
                  </p>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div
        className="card border-0 shadow-sm mt-4"
        style={{ borderRadius: '14px' }}
      >
        <div className="card-body p-4">
          <h5 style={{ color: '#132F3F', fontWeight: 700 }}>
            Payment Management
          </h5>
          <p style={{ color: '#64748B', marginBottom: 0 }}>
            Review submitted payment details, check worker confirmations
            and verify payments from the Manage Payments section.
          </p>
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;
