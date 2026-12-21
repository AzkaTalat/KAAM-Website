
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiRequest } from '../utils/api';

import {
  FaUserCircle,
  FaEnvelope,
  FaUser,
  FaIdCard,
  FaCalendarAlt,
  FaCheckCircle,
  FaExchangeAlt,
  FaBriefcase,
  FaClipboardList,
  FaFileAlt,
  FaMoneyBillWave,
  FaEdit,
  FaSave,
  FaTimes,
  FaSignOutAlt,
  FaPhone,
  FaMapMarkerAlt,
  FaInfoCircle,
  FaTools,
  FaAward
} from 'react-icons/fa';

const getArray = (response, key) => {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.[key])) return response[key];
  return [];
};

function Profile() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [tasks, setTasks] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [sentOffers, setSentOffers] = useState([]);
  const [receivedOffers, setReceivedOffers] = useState([]);
  const [payments, setPayments] = useState([]);

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    location: '',
    bio: '',
    skills: '',
    experience: ''
  });

  const activeMode = user?.activeMode || 'client';
  const isClient = activeMode === 'client';
  const isWorker = activeMode === 'worker';

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const token = localStorage.getItem('kaamToken');

        if (!token) {
          navigate('/login');
          return;
        }

        const response = await apiRequest('/auth/me');
        const profile = response.user;

        if (!profile) {
          throw new Error('Unable to load account information.');
        }

        setUser(profile);

        localStorage.setItem(
          'kaamCurrentUser',
          JSON.stringify(profile)
        );

        setFormData({
          name: profile.name || '',
          phone: profile.phone || '',
          location: profile.location || '',
          bio: profile.bio || '',
          skills: Array.isArray(profile.skills)
            ? profile.skills.join(', ')
            : '',
          experience: profile.experience || ''
        });

        const requests = isProfileMode(profile.activeMode);

        const results = await Promise.allSettled(
          requests.map((endpoint) => apiRequest(endpoint))
        );

        const data = {};

        requests.forEach((endpoint, index) => {
          if (results[index].status === 'fulfilled') {
            data[endpoint] = results[index].value;
          } else {
            console.error(
              `Unable to load ${endpoint}:`,
              results[index].reason
            );
          }
        });

        if (profile.activeMode === 'client') {
          setTasks(
            getArray(data['/tasks/my-tasks'], 'tasks')
          );

          setReceivedOffers(
            getArray(data['/offers/received'], 'offers')
          );
        } else {
          setJobs(
            getArray(data['/tasks/my-jobs'], 'tasks')
          );

          setSentOffers(
            getArray(data['/offers/my-offers'], 'offers')
          );

          const paymentResponse = await apiRequest(
            '/payments/my-payments'
          ).catch(() => null);

          setPayments(
            getArray(paymentResponse, 'payments')
          );
        }
      } catch (err) {
        setError(err.message || 'Unable to load profile.');

        if (
          err.message?.toLowerCase().includes('token') ||
          err.message?.toLowerCase().includes('unauthorized')
        ) {
          localStorage.removeItem('kaamToken');
          localStorage.removeItem('kaamCurrentUser');
          navigate('/login');
        }
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, [navigate]);

  function isProfileMode(mode) {
    if (mode === 'client') {
      return [
        '/tasks/my-tasks',
        '/offers/received'
      ];
    }

    return [
      '/tasks/my-jobs',
      '/offers/my-offers'
    ];
  }

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  // Save Profile to MongoDB
  const handleSaveProfile = async () => {
    if (!formData.name.trim()) {
      setError('Please enter your full name.');
      return;
    }

    try {
      setSaving(true);
      setError('');

      const response = await apiRequest('/auth/profile', {
        method: 'PUT',
        body: JSON.stringify({
          name: formData.name.trim(),
          phone: formData.phone.trim(),
          location: formData.location.trim(),
          bio: formData.bio.trim(),
          skills: formData.skills
            .split(',')
            .map((skill) => skill.trim())
            .filter(Boolean),
          experience: formData.experience.trim()
        })
      });

      const updatedUser = response.user;

      setUser(updatedUser);

      localStorage.setItem(
        'kaamCurrentUser',
        JSON.stringify(updatedUser)
      );

      setFormData({
        name: updatedUser.name || '',
        phone: updatedUser.phone || '',
        location: updatedUser.location || '',
        bio: updatedUser.bio || '',
        skills: (updatedUser.skills || []).join(', '),
        experience: updatedUser.experience || ''
      });

      setEditing(false);
    } catch (err) {
      setError(err.message || 'Profile update failed.');
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setFormData({
      name: user.name || '',
      phone: user.phone || '',
      location: user.location || '',
      bio: user.bio || '',
      skills: (user.skills || []).join(', '),
      experience: user.experience || ''
    });

    setError('');
    setEditing(false);
  };

  const handleLogout = () => {
    localStorage.removeItem('kaamToken');
    localStorage.removeItem('kaamCurrentUser');
    navigate('/login');
  };

  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-success" />
        <p className="mt-3 text-muted">
          Loading your profile...
        </p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="container py-5 text-center">
        <p className="text-danger">
          {error || 'Unable to load profile.'}
        </p>

        <button
          className="btn btn-success"
          onClick={() => navigate('/login')}
        >
          Go to Login
        </button>
      </div>
    );
  }

  const myTasks = tasks;

  const acceptedOffers = isClient
    ? receivedOffers.filter(
        (offer) => offer.status === 'Accepted'
      )
    : sentOffers.filter(
        (offer) => offer.status === 'Accepted'
      );

  const activeJobs = isClient
    ? myTasks.filter(
        (task) => task.status === 'In Progress'
      )
    : jobs.filter(
        (task) => task.status === 'In Progress'
      );

  const completedJobs = isClient
    ? myTasks.filter(
        (task) => task.status === 'Completed'
      )
    : jobs.filter(
        (task) => task.status === 'Completed'
      );

  const verifiedPayments = payments.filter(
    (payment) =>
      payment.status === 'Verified & Paid' &&
      payment.workerConfirmed === true &&
      payment.adminVerified === true
  );

  const totalEarnings = verifiedPayments.reduce(
    (total, payment) =>
      total + Number(payment.amount || 0),
    0
  );

  const stats = isClient
    ? [
        {
          title: 'Tasks Posted',
          value: myTasks.length,
          icon: <FaClipboardList />
        },
        {
          title: 'Offers Received',
          value: receivedOffers.length,
          icon: <FaFileAlt />
        },
        {
          title: 'Accepted Offers',
          value: acceptedOffers.length,
          icon: <FaCheckCircle />
        },
        {
          title: 'Active Jobs',
          value: activeJobs.length,
          icon: <FaBriefcase />
        },
        {
          title: 'Completed Jobs',
          value: completedJobs.length,
          icon: <FaCheckCircle />
        }
      ]
    : [
        {
          title: 'Offers Sent',
          value: sentOffers.length,
          icon: <FaFileAlt />
        },
        {
          title: 'Accepted Offers',
          value: acceptedOffers.length,
          icon: <FaCheckCircle />
        },
        {
          title: 'Active Jobs',
          value: activeJobs.length,
          icon: <FaBriefcase />
        },
        {
          title: 'Completed Jobs',
          value: completedJobs.length,
          icon: <FaClipboardList />
        },
        {
          title: 'Total Earnings',
          value: `PKR ${totalEarnings.toLocaleString()}`,
          icon: <FaMoneyBillWave />
        }
      ];

  const registrationDate = user.createdAt
    ? new Date(user.createdAt).toLocaleDateString()
    : 'Not available';

  const accountType = user.isAdmin
    ? 'Admin'
    : (user.modes || []).join(' & ') || 'Not available';

  const renderField = (
    label,
    name,
    icon,
    placeholder,
    type = 'text'
  ) => (
    <div className="col-md-6">
      <div className="d-flex align-items-start gap-3">
        <span style={{ color: '#0F9D6A', fontSize: '20px' }}>
          {icon}
        </span>

        <div className="flex-grow-1">
          <small className="text-muted">{label}</small>

          {editing ? (
            <input
              type={type}
              name={name}
              className="form-control mt-1"
              value={formData[name]}
              onChange={handleChange}
              placeholder={placeholder}
            />
          ) : (
            <h6 className="fw-semibold mb-0">
              {user[name] || 'Not added yet'}
            </h6>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="container py-5" style={{ minHeight: '80vh' }}>

      {/* PAGE HEADER */}
      <div className="text-center mb-5">
        <FaUserCircle
          size={55}
          style={{ color: '#0F9D6A' }}
          className="mb-3"
        />

        <h2 className="fw-bold">My Profile</h2>

        <p className="text-muted">
          View and manage your KAAM account information.
        </p>
      </div>

      {error && (
        <div className="alert alert-warning">
          {error}
        </div>
      )}

      {/* PERSONAL INFORMATION */}
      <div className="card border-0 shadow-sm rounded-4 p-4 mb-4">

        <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">

          <h5 className="fw-bold mb-0">
            Personal Information
          </h5>

          {!editing ? (
            <button
              type="button"
              className="btn btn-outline-success btn-sm"
              onClick={() => {
                setError('');
                setEditing(true);
              }}
            >
              <FaEdit className="me-2" />
              Edit Profile
            </button>
          ) : (
            <div className="d-flex gap-2">
              <button
                type="button"
                className="btn btn-success btn-sm"
                onClick={handleSaveProfile}
                disabled={saving}
              >
                <FaSave className="me-2" />
                {saving ? 'Saving...' : 'Save'}
              </button>

              <button
                type="button"
                className="btn btn-outline-secondary btn-sm"
                onClick={handleCancel}
                disabled={saving}
              >
                <FaTimes className="me-2" />
                Cancel
              </button>
            </div>
          )}
        </div>

        <div className="row g-4">

          {renderField(
            'Full Name',
            'name',
            <FaUser />,
            'Enter your full name'
          )}

          <div className="col-md-6">
            <div className="d-flex align-items-center gap-3">
              <FaEnvelope size={22} style={{ color: '#0F9D6A' }} />

              <div>
                <small className="text-muted">Email Address</small>
                <h6 className="fw-semibold mb-0">{user.email}</h6>
              </div>
            </div>
          </div>

          {renderField(
            'Phone Number',
            'phone',
            <FaPhone />,
            'Enter your phone number',
            'tel'
          )}

          {renderField(
            'City / Location',
            'location',
            <FaMapMarkerAlt />,
            'Enter your city'
          )}

          <div className="col-12">
            <div className="d-flex align-items-start gap-3">
              <FaInfoCircle size={22} style={{ color: '#0F9D6A' }} />

              <div className="flex-grow-1">
                <small className="text-muted">Profile Bio</small>

                {editing ? (
                  <textarea
                    name="bio"
                    className="form-control mt-1"
                    rows="3"
                    value={formData.bio}
                    onChange={handleChange}
                    placeholder="Write a short introduction about yourself..."
                  />
                ) : (
                  <p className="fw-semibold mb-0">
                    {user.bio || 'Not added yet'}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* PROFESSIONAL INFORMATION */}
          {isWorker && (
            <>
              <div className="col-12">
                <hr />

                <h5 className="fw-bold mb-1">
                  Professional Information
                </h5>

                <p className="text-muted mb-0">
                  Add your skills and experience to help clients
                  understand your professional background.
                </p>
              </div>

              <div className="col-12">
                <div className="d-flex align-items-start gap-3">
                  <FaTools size={22} style={{ color: '#0F9D6A' }} />

                  <div className="flex-grow-1">
                    <small className="text-muted">Skills</small>

                    {editing ? (
                      <>
                        <input
                          type="text"
                          name="skills"
                          className="form-control mt-1"
                          value={formData.skills}
                          onChange={handleChange}
                          placeholder="e.g. Web Design, HTML, CSS"
                        />

                        <small className="text-muted">
                          Separate multiple skills with commas.
                        </small>
                      </>
                    ) : (
                      <div className="d-flex flex-wrap gap-2 mt-2">
                        {user.skills?.length > 0 ? (
                          user.skills.map((skill, index) => (
                            <span
                              key={index}
                              className="badge rounded-pill"
                              style={{
                                background: '#E8F5EE',
                                color: '#0F9D6A',
                                padding: '8px 12px'
                              }}
                            >
                              {skill}
                            </span>
                          ))
                        ) : (
                          <span className="text-muted">
                            Not added yet
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="col-md-6">
                <div className="d-flex align-items-start gap-3">
                  <FaAward size={22} style={{ color: '#0F9D6A' }} />

                  <div className="flex-grow-1">
                    <small className="text-muted">Experience</small>

                    {editing ? (
                      <input
                        type="text"
                        name="experience"
                        className="form-control mt-1"
                        value={formData.experience}
                        onChange={handleChange}
                        placeholder="e.g. 2 years"
                      />
                    ) : (
                      <h6 className="fw-semibold mb-0">
                        {user.experience || 'Not added yet'}
                      </h6>
                    )}
                  </div>
                </div>
              </div>
            </>
          )}

          <div className="col-md-6">
            <div className="d-flex align-items-center gap-3">
              <FaUserCircle size={22} style={{ color: '#0F9D6A' }} />

              <div>
                <small className="text-muted">Account Type</small>
                <h6 className="fw-semibold mb-0 text-capitalize">
                  {accountType}
                </h6>
              </div>
            </div>
          </div>

          <div className="col-md-6">
            <div className="d-flex align-items-center gap-3">
              <FaExchangeAlt size={22} style={{ color: '#0F9D6A' }} />

              <div>
                <small className="text-muted">Active Mode</small>
                <h6 className="fw-semibold mb-0 text-capitalize">
                  {user.activeMode || 'Not available'}
                </h6>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* ACCOUNT INFORMATION */}
      <div className="card border-0 shadow-sm rounded-4 p-4 mb-4">

        <h5 className="fw-bold mb-4">Account Information</h5>

        <div className="row g-4">

          <div className="col-md-6">
            <div className="d-flex align-items-center gap-3">
              <FaIdCard size={22} style={{ color: '#0F9D6A' }} />

              <div>
                <small className="text-muted">Account ID</small>
                <h6 className="fw-semibold mb-0">{user.id}</h6>
              </div>
            </div>
          </div>

          <div className="col-md-6">
            <div className="d-flex align-items-center gap-3">
              <FaCalendarAlt size={22} style={{ color: '#0F9D6A' }} />

              <div>
                <small className="text-muted">Registration Date</small>
                <h6 className="fw-semibold mb-0">
                  {registrationDate}
                </h6>
              </div>
            </div>
          </div>

          <div className="col-md-6">
            <div className="d-flex align-items-center gap-3">
              <FaCheckCircle size={22} style={{ color: '#0F9D6A' }} />

              <div>
                <small className="text-muted">Account Status</small>
                <h6 className="fw-semibold mb-0">
                  {user.status || 'Active'}
                </h6>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* ACTIVITY STATISTICS */}
      <div className="mb-4">

        <h5 className="fw-bold mb-4">My KAAM Activity</h5>

        <div className="row g-3">
          {stats.map((stat, index) => (
            <div className="col-sm-6 col-lg-4" key={index}>
              <div className="card border-0 shadow-sm rounded-4 p-4 h-100">

                <div className="d-flex align-items-center mb-3">
                  <span
                    className="d-flex align-items-center justify-content-center rounded-circle"
                    style={{
                      width: '45px',
                      height: '45px',
                      background: '#E8F5EE',
                      color: '#0F9D6A',
                      fontSize: '20px'
                    }}
                  >
                    {stat.icon}
                  </span>
                </div>

                <h4 className="fw-bold mb-1">{stat.value}</h4>

                <p className="text-muted mb-0">{stat.title}</p>

              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ACCOUNT ACTIONS */}
      <div className="card border-0 shadow-sm rounded-4 p-4">

        <h5 className="fw-bold mb-3">Account Actions</h5>

        <button
          type="button"
          className="btn btn-danger"
          onClick={handleLogout}
        >
          <FaSignOutAlt className="me-2" />
          Logout
        </button>

      </div>

    </div>
  );
}

export default Profile;
