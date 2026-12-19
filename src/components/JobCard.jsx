
import React from 'react';
import { Link } from 'react-router-dom';

import {
  FaBriefcase,
  FaCalendarAlt,
  FaMoneyBillWave,
  FaMapMarkerAlt,
  FaBookmark,
  FaRegBookmark
} from 'react-icons/fa';

import { useSavedJobs } from '../context/SavedJobsContext';

function JobCard({ job, workerSkills = [], currentUser }) {
  const { saveJob, removeJob, isSaved } = useSavedJobs();

  const jobId = job._id || job.id;
  const saved = isSaved(jobId);

  const isOwnTask =
    job.owner?.email?.toLowerCase() ===
    currentUser?.email?.toLowerCase();

  const requiredSkills = Array.isArray(job.requiredSkills)
    ? job.requiredSkills
    : typeof job.requiredSkills === 'string'
      ? job.requiredSkills.split(',').map(skill => skill.trim())
      : [];

  const clientName = job.owner?.name || job.clientName || 'Client';

  const deadline = job.deadline
    ? new Date(job.deadline).toLocaleDateString()
    : 'Not specified';

  function handleSave() {
    if (saved) {
      removeJob(jobId);
    } else {
      saveJob(job);
    }
  }

  return (
    <div className="col-md-6 col-lg-4">
      <div className="card h-100 border-0 shadow-sm p-3">

        <div className="d-flex justify-content-between align-items-center mb-3">
          <span className={`badge ${isOwnTask ? 'bg-secondary' : 'bg-success'}`}>
            {isOwnTask ? 'Your Task' : job.status}
          </span>

          <FaBriefcase className="text-success" size={20} />
        </div>

        <h5 className="fw-bold">{job.title}</h5>

        <p className="text-muted small mb-2">
          {job.category}
        </p>

        <p className="text-muted">
          {(job.description || '').length > 110
            ? `${job.description.slice(0, 110)}...`
            : job.description}
        </p>

        {requiredSkills.length > 0 && (
          <div className="mb-3">
            <small className="fw-semibold d-block mb-2">
              Required Skills:
            </small>

            <div className="d-flex flex-wrap gap-2">
              {requiredSkills.map((skill, index) => (
                <span
                  key={`${skill}-${index}`}
                  className={`badge ${
                    workerSkills.includes(String(skill).toLowerCase())
                      ? 'bg-success'
                      : 'bg-secondary'
                  }`}
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>
        )}

        <hr />

        <p className="mb-2">
          <FaMoneyBillWave className="me-2 text-success" />
          <strong>
            PKR {Number(job.budget || 0).toLocaleString()}
          </strong>
        </p>

        <p className="mb-2">
          <FaCalendarAlt className="me-2 text-success" />
          Deadline: {deadline}
        </p>

        <p className="mb-3">
          <FaMapMarkerAlt className="me-2 text-success" />
          {job.location || 'Location not specified'}
        </p>

        <p className="text-muted small mb-3">
          Posted by: {clientName}
        </p>

        <div className="d-flex flex-column gap-2 mt-auto">

          <Link
            to={`/job-details/${jobId}`}
            state={{ job }}
            className="btn btn-primary w-100"
          >
            View Details
          </Link>

          {!isOwnTask && (
            <button
              type="button"
              className={`btn ${
                saved ? 'btn-success' : 'btn-outline-success'
              } w-100`}
              onClick={handleSave}
            >
              {saved
                ? <FaBookmark className="me-2" />
                : <FaRegBookmark className="me-2" />
              }
              {saved ? 'Remove Saved Job' : 'Save Job'}
            </button>
          )}

        </div>
      </div>
    </div>
  );
}

export default React.memo(JobCard);
