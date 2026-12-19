
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

import {
  FaBriefcase,
  FaCalendarAlt,
  FaMoneyBillWave,
  FaMapMarkerAlt,
  FaUser,
  FaArrowLeft,
  FaPaperPlane
} from 'react-icons/fa';

import { apiRequest } from '../utils/api';

function readStorage(key, fallback = null) {
  try {
    return JSON.parse(
      localStorage.getItem(key) || JSON.stringify(fallback)
    );
  } catch {
    return fallback;
  }
}

function JobDetails() {
  const { jobId } = useParams();
  const navigate = useNavigate();

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const currentUser = readStorage('kaamCurrentUser');

  useEffect(() => {
    if (!currentUser?.email) {
      navigate('/login');
      return;
    }

    let isMounted = true;

    async function fetchJob() {
      try {
        setLoading(true);
        setError('');

        const data = await apiRequest(`/tasks/${jobId}`);

        if (isMounted) {
          setJob(data.task || null);
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || 'Unable to load job details.');
          setJob(null);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    fetchJob();

    return () => {
      isMounted = false;
    };
  }, [jobId, navigate, currentUser?.email]);

  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-success" />
        <p className="text-muted mt-3">Loading job details...</p>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="container py-5 text-center">
        <FaBriefcase size={45} className="text-muted mb-3" />

        <h4>Job Not Found</h4>

        <p className="text-muted">
          {error || 'This job may have been deleted or is no longer available.'}
        </p>

        <button
          type="button"
          className="btn btn-success"
          onClick={() => navigate('/browse-jobs')}
        >
          Back to Browse Jobs
        </button>
      </div>
    );
  }

  const isOwnTask =
    job.owner?.email?.toLowerCase() ===
    currentUser?.email?.toLowerCase();

  const canSendOffer = job.status === 'Open' && !isOwnTask;

  const clientName = job.owner?.name || 'Client';

  const deadline = job.deadline
    ? new Date(job.deadline).toLocaleDateString()
    : 'Not specified';

  return (
    <div className="container py-5">

      <button
        type="button"
        className="btn btn-link text-success text-decoration-none d-inline-flex align-items-center mb-4 p-0"
        onClick={() => navigate('/browse-jobs')}
      >
        <FaArrowLeft className="me-2" />
        Back to Browse Jobs
      </button>

      <div className="card border-0 shadow-sm p-4 p-md-5">

        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
          <span className={`badge ${
            job.status === 'Open' ? 'bg-success' : 'bg-secondary'
          }`}>
            {job.status}
          </span>

          <span className="text-muted small">
            Job ID: {job._id}
          </span>
        </div>

        <h2 className="fw-bold mb-3">{job.title}</h2>

        <p className="text-muted mb-4">
          {job.category || 'General'}
        </p>

        <hr />

        <h5 className="fw-bold mb-3">Job Description</h5>

        <p style={{ whiteSpace: 'pre-wrap', lineHeight: '1.8' }}>
          {job.description || 'No description provided.'}
        </p>

        <hr />

        <h5 className="fw-bold mb-4">Job Information</h5>

        <div className="row g-4">

          <div className="col-md-6">
            <div className="d-flex align-items-center gap-3">
              <FaMoneyBillWave className="text-success" size={22} />
              <div>
                <small className="text-muted">Budget</small>
                <h6 className="mb-0 fw-bold">
                  PKR {Number(job.budget || 0).toLocaleString()}
                </h6>
              </div>
            </div>
          </div>

          <div className="col-md-6">
            <div className="d-flex align-items-center gap-3">
              <FaCalendarAlt className="text-success" size={22} />
              <div>
                <small className="text-muted">Deadline</small>
                <h6 className="mb-0 fw-bold">{deadline}</h6>
              </div>
            </div>
          </div>

          <div className="col-md-6">
            <div className="d-flex align-items-center gap-3">
              <FaMapMarkerAlt className="text-success" size={22} />
              <div>
                <small className="text-muted">Location</small>
                <h6 className="mb-0 fw-bold">
                  {job.location || 'Not specified'}
                </h6>
              </div>
            </div>
          </div>

          <div className="col-md-6">
            <div className="d-flex align-items-center gap-3">
              <FaUser className="text-success" size={22} />
              <div>
                <small className="text-muted">Posted By</small>
                <h6 className="mb-0 fw-bold">{clientName}</h6>
              </div>
            </div>
          </div>

          <div className="col-md-6">
            <div className="d-flex align-items-center gap-3">
              <FaBriefcase className="text-success" size={22} />
              <div>
                <small className="text-muted">Category</small>
                <h6 className="mb-0 fw-bold">
                  {job.category || 'General'}
                </h6>
              </div>
            </div>
          </div>

        </div>

        <hr className="my-4" />

        {isOwnTask ? (
          <div className="alert alert-secondary mb-0">
            This is your own posted task. You cannot send an offer to yourself.
          </div>
        ) : canSendOffer ? (
          <button
            type="button"
            className="btn btn-success btn-lg w-100"
            onClick={() => navigate('/send-offer', { state: { job } })}
          >
            <FaPaperPlane className="me-2" />
            Send Offer for This Job
          </button>
        ) : (
          <div className="alert alert-warning mb-0">
            This job is no longer open for offers.
          </div>
        )}

      </div>
    </div>
  );
}

export default JobDetails;
