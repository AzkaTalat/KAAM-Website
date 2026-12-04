
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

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

function readStorage(key, fallback = null) {
  try {
    return JSON.parse(
      localStorage.getItem(key) || JSON.stringify(fallback)
    );
  } catch {
    return fallback;
  }
}

function Profile() {
  const navigate = useNavigate();

  const [currentUser, setCurrentUser] = useState(() =>
    readStorage('kaamCurrentUser', null)
  );

  const [users, setUsers] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [offers, setOffers] = useState([]);

  const [editing, setEditing] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    location: '',
    bio: '',
    skills: '',
    experience: ''
  });

  useEffect(() => {
    if (!currentUser?.email) {
      navigate('/login');
      return;
    }

    setUsers(readStorage('kaamUsers', []));
    setTasks(readStorage('kaamTasks', []));
    setOffers(readStorage('kaamOffers', []));
  }, []);

  if (!currentUser?.email) {
    return null;
  }

  const email = currentUser.email.toLowerCase();

  const savedUser = users.find(
    (item) => item.email?.toLowerCase() === email
  );

  const user = {
    ...savedUser,
    ...currentUser
  };

  const role = user.role || 'client';
  const activeMode = user.activeMode || role;
  const isClient = activeMode === 'client';
  const isWorker = activeMode === 'worker';

  useEffect(() => {
    setFormData({
      name: user.name || '',
      phone: user.phone || '',
      location: user.location || '',
      bio: user.bio || '',
      skills: Array.isArray(user.skills)
        ? user.skills.join(', ')
        : user.skills || '',
      experience: user.experience || ''
    });
  }, [currentUser, users]);

  const myTasks = tasks.filter(
    (task) => task.clientEmail?.toLowerCase() === email
  );

  const myOffersSent = offers.filter(
    (offer) => offer.workerEmail?.toLowerCase() === email
  );

  const myOffersReceived = offers.filter(
    (offer) => offer.clientEmail?.toLowerCase() === email
  );

  const myAssignedJobs = tasks.filter(
    (task) =>
      task.assignedWorkerEmail?.toLowerCase() === email
  );

  const acceptedOffers = isClient
    ? myOffersReceived.filter(
        (offer) => offer.status === 'Accepted'
      )
    : myOffersSent.filter(
        (offer) => offer.status === 'Accepted'
      );

  const activeJobs = isClient
    ? myTasks.filter(
        (task) => task.status === 'In Progress'
      )
    : myAssignedJobs.filter(
        (task) => task.status === 'In Progress'
      );

  const completedJobs = isClient
    ? myTasks.filter(
        (task) => task.status === 'Completed'
      )
    : myAssignedJobs.filter(
        (task) => task.status === 'Completed'
      );

  const totalEarnings = myAssignedJobs
    .filter((task) => task.status === 'Completed')
    .reduce(
      (total, task) =>
        total + Number(task.agreedAmount || 0),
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
          value: myOffersReceived.length,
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
          value: myOffersSent.length,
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
    : user.registrationDate
      ? new Date(user.registrationDate).toLocaleDateString()
      : 'Not available';

  const accountStatus = user.status || 'Not available';

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  const handleSaveProfile = () => {
    if (!formData.name.trim()) {
      alert('Please enter your full name.');
      return;
    }

    const updatedUser = {
      ...user,
      name: formData.name.trim(),
      phone: formData.phone.trim(),
      location: formData.location.trim(),
      bio: formData.bio.trim(),
      skills: formData.skills
        .split(',')
        .map((skill) => skill.trim())
        .filter(Boolean),
      experience: formData.experience.trim()
    };

    const userExists = users.some(
      (item) => item.email?.toLowerCase() === email
    );

    const updatedUsers = userExists
      ? users.map((item) =>
          item.email?.toLowerCase() === email
            ? { ...item, ...updatedUser }
            : item
        )
      : [...users, updatedUser];

    localStorage.setItem(
      'kaamCurrentUser',
      JSON.stringify(updatedUser)
    );

    localStorage.setItem(
      'kaamUsers',
      JSON.stringify(updatedUsers)
    );

    setCurrentUser(updatedUser);
    setUsers(updatedUsers);
    setEditing(false);

    alert('Profile updated successfully!');
  };

  const handleCancel = () => {
    setFormData({
      name: user.name || '',
      phone: user.phone || '',
      location: user.location || '',
      bio: user.bio || '',
      skills: Array.isArray(user.skills)
        ? user.skills.join(', ')
        : user.skills || '',
      experience: user.experience || ''
    });

    setEditing(false);
  };

  const handleLogout = () => {
    localStorage.removeItem('kaamCurrentUser');
    navigate('/login');
  };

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
    <div
      className="container py-5"
      style={{ minHeight: '80vh' }}
    >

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
              onClick={() => setEditing(true)}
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
              >
                <FaSave className="me-2" />
                Save
              </button>

              <button
                type="button"
                className="btn btn-outline-secondary btn-sm"
                onClick={handleCancel}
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
              <FaEnvelope
                size={22}
                style={{ color: '#0F9D6A' }}
              />

              <div>
                <small className="text-muted">
                  Email Address
                </small>

                <h6 className="fw-semibold mb-0">
                  {user.email}
                </h6>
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
              <FaInfoCircle
                size={22}
                style={{ color: '#0F9D6A' }}
              />

              <div className="flex-grow-1">
                <small className="text-muted">
                  Profile Bio
                </small>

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

          {/* WORKER PROFESSIONAL INFORMATION */}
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
                  <FaTools
                    size={22}
                    style={{ color: '#0F9D6A' }}
                  />

                  <div className="flex-grow-1">
                    <small className="text-muted">
                      Skills
                    </small>

                    {editing ? (
                      <>
                        <input
                          type="text"
                          name="skills"
                          className="form-control mt-1"
                          value={formData.skills}
                          onChange={handleChange}
                          placeholder="e.g. Plumbing, Electrician, Painting"
                        />

                        <small className="text-muted">
                          Separate multiple skills with commas.
                        </small>
                      </>
                    ) : (
                      <div className="d-flex flex-wrap gap-2 mt-2">
                        {Array.isArray(user.skills) &&
                        user.skills.length > 0 ? (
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
                  <FaAward
                    size={22}
                    style={{ color: '#0F9D6A' }}
                  />

                  <div className="flex-grow-1">
                    <small className="text-muted">
                      Experience
                    </small>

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
              <FaUserCircle
                size={22}
                style={{ color: '#0F9D6A' }}
              />

              <div>
                <small className="text-muted">
                  Account Type
                </small>

                <h6 className="fw-semibold mb-0 text-capitalize">
                  {role}
                </h6>
              </div>
            </div>
          </div>

          <div className="col-md-6">
            <div className="d-flex align-items-center gap-3">
              <FaExchangeAlt
                size={22}
                style={{ color: '#0F9D6A' }}
              />

              <div>
                <small className="text-muted">
                  Active Mode
                </small>

                <h6 className="fw-semibold mb-0 text-capitalize">
                  {activeMode}
                </h6>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* ACCOUNT INFORMATION */}
      <div className="card border-0 shadow-sm rounded-4 p-4 mb-4">

        <h5 className="fw-bold mb-4">
          Account Information
        </h5>

        <div className="row g-4">

          <div className="col-md-6">
            <div className="d-flex align-items-center gap-3">
              <FaIdCard
                size={22}
                style={{ color: '#0F9D6A' }}
              />

              <div>
                <small className="text-muted">
                  Account ID
                </small>

                <h6 className="fw-semibold mb-0">
                  {user.id || user.accountId || 'Not available'}
                </h6>
              </div>
            </div>
          </div>

          <div className="col-md-6">
            <div className="d-flex align-items-center gap-3">
              <FaCalendarAlt
                size={22}
                style={{ color: '#0F9D6A' }}
              />

              <div>
                <small className="text-muted">
                  Registration Date
                </small>

                <h6 className="fw-semibold mb-0">
                  {user.createdAt
                    ? new Date(user.createdAt).toLocaleDateString()
                    : user.registrationDate
                      ? new Date(user.registrationDate).toLocaleDateString()
                      : 'Not available'}
                </h6>
              </div>
            </div>
          </div>

          <div className="col-md-6">
            <div className="d-flex align-items-center gap-3">
              <FaCheckCircle
                size={22}
                style={{ color: '#0F9D6A' }}
              />

              <div>
                <small className="text-muted">
                  Account Status
                </small>

                <h6 className="fw-semibold mb-0">
                  {user.status || 'Not available'}
                </h6>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* ACTIVITY STATISTICS */}
      <div className="mb-4">

        <h5 className="fw-bold mb-4">
          My KAAM Activity
        </h5>

        <div className="row g-3">
          {stats.map((stat, index) => (
            <div
              className="col-sm-6 col-lg-4"
              key={index}
            >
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

                <h4 className="fw-bold mb-1">
                  {stat.value}
                </h4>

                <p className="text-muted mb-0">
                  {stat.title}
                </p>

              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ACCOUNT ACTIONS */}
      <div className="card border-0 shadow-sm rounded-4 p-4">

        <h5 className="fw-bold mb-3">
          Account Actions
        </h5>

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
