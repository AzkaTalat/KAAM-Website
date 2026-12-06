
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import {
  FaSearch,
  FaBriefcase,
  FaCalendarAlt,
  FaMoneyBillWave,
  FaMapMarkerAlt
} from 'react-icons/fa';

function readStorage(key, fallback = []) {
  try {
    return JSON.parse(
      localStorage.getItem(key) || JSON.stringify(fallback)
    );
  } catch {
    return fallback;
  }
}

function normalizeSkills(skills) {
  if (Array.isArray(skills)) {
    return skills
      .map(skill => String(skill).trim().toLowerCase())
      .filter(Boolean);
  }

  if (typeof skills === 'string') {
    return skills
      .split(',')
      .map(skill => skill.trim().toLowerCase())
      .filter(Boolean);
  }

  return [];
}

function BrowseJobs() {
  const [jobs, setJobs] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [showAllJobs, setShowAllJobs] = useState(false);

  const navigate = useNavigate();
  const currentUser = readStorage('kaamCurrentUser', null);

  // Get latest worker profile skills
  const users = readStorage('kaamUsers', []);

  const savedWorker = Array.isArray(users)
    ? users.find(
        user =>
          user.email?.toLowerCase() ===
          currentUser?.email?.toLowerCase()
      )
    : null;

  const workerSkills = normalizeSkills(
    currentUser?.skills?.length
      ? currentUser.skills
      : savedWorker?.skills
  );

  useEffect(() => {
    if (!currentUser?.email) {
      navigate('/login');
      return;
    }

    const savedTasks = readStorage('kaamTasks', []);
    setJobs(Array.isArray(savedTasks) ? savedTasks : []);
  }, [navigate, currentUser?.email]);

  const filteredJobs = jobs.filter(job => {
    if (job.status !== 'Open') return false;

    const title = (job.title || '').toLowerCase();
    const description = (job.description || '').toLowerCase();
    const searchText = search.trim().toLowerCase();

    const matchesSearch =
      title.includes(searchText) ||
      description.includes(searchText);

    const matchesCategory =
      category === 'All' || job.category === category;

    const requiredSkills = normalizeSkills(job.requiredSkills);

    // A job matches if at least one required skill
    // is available in the worker's profile.
    const matchesSkills =
      requiredSkills.length > 0 &&
      requiredSkills.some(skill => workerSkills.includes(skill));

    const matchesSkillFilter =
      showAllJobs || matchesSkills;

    return (
      matchesSearch &&
      matchesCategory &&
      matchesSkillFilter
    );
  });

  return (
    <div className="container py-5">
      <div className="text-center mb-5">
        <h2 className="fw-bold">Browse Jobs</h2>
        <p className="text-muted">
          Explore available tasks and find work that matches your skills.
        </p>
      </div>

      {/* Worker Skills */}
      <div className="card border-0 shadow-sm p-3 mb-4">
        <h6 className="fw-bold mb-2">Your Profile Skills</h6>

        {workerSkills.length > 0 ? (
          <div className="d-flex flex-wrap gap-2">
            {workerSkills.map(skill => (
              <span
                key={skill}
                className="badge bg-success px-3 py-2"
              >
                {skill}
              </span>
            ))}
          </div>
        ) : (
          <p className="text-muted mb-0">
            No skills added to your profile.
            Please update your skills in Profile.
          </p>
        )}
      </div>

      {/* Matching Jobs Toggle */}
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h5 className="fw-bold mb-1">
            {showAllJobs ? 'All Available Jobs' : 'Jobs Matching Your Skills'}
          </h5>

          <p className="text-muted small mb-0">
            {showAllJobs
              ? 'Showing all open tasks.'
              : 'Showing open tasks that match at least one of your skills.'}
          </p>
        </div>

        <button
          type="button"
          className="btn btn-outline-success"
          onClick={() => setShowAllJobs(!showAllJobs)}
        >
          {showAllJobs ? 'Show Matching Jobs' : 'Show All Jobs'}
        </button>
      </div>

      {/* Search and Category */}
      <div className="row g-3 mb-4">
        <div className="col-md-8">
          <div className="input-group">
            <span className="input-group-text">
              <FaSearch />
            </span>

            <input
              type="text"
              className="form-control"
              placeholder="Search jobs by title or description..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="col-md-4">
          <select
            className="form-select"
            value={category}
            onChange={e => setCategory(e.target.value)}
          >
            <option value="All">All Categories</option>
            <option value="Technology">Technology</option>
            <option value="Design & Creative">Design & Creative</option>
            <option value="Home Services">Home Services</option>
            <option value="Marketing">Marketing</option>
          </select>
        </div>
      </div>

      {/* Job Count */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h5 className="fw-bold mb-0">Available Tasks</h5>

        <span className="text-muted">
          {filteredJobs.length} Jobs Found
        </span>
      </div>

      {/* Jobs */}
      {filteredJobs.length > 0 ? (
        <div className="row g-4">
          {filteredJobs.map(job => {
            const isOwnTask =
              job.clientEmail?.toLowerCase() ===
              currentUser?.email?.toLowerCase();

            const requiredSkills = normalizeSkills(job.requiredSkills);

            return (
              <div className="col-md-6 col-lg-4" key={job.id}>
                <div className="card h-100 border-0 shadow-sm p-3">

                  <div className="d-flex justify-content-between mb-3">
                    <span className={`badge ${isOwnTask ? 'bg-secondary' : 'bg-success'}`}>
                      {isOwnTask ? 'Your Task' : 'Open'}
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

                  {/* Required Skills */}
                  {requiredSkills.length > 0 && (
                    <div className="mb-3">
                      <small className="fw-semibold d-block mb-2">
                        Required Skills:
                      </small>

                      <div className="d-flex flex-wrap gap-2">
                        {requiredSkills.map(skill => (
                          <span
                            key={skill}
                            className={`badge ${
                              workerSkills.includes(skill)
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
                    Deadline: {job.deadline || 'Not specified'}
                  </p>

                  <p className="mb-3">
                    <FaMapMarkerAlt className="me-2 text-success" />
                    {job.location || 'Location not specified'}
                  </p>

                  <p className="text-muted small mb-3">
                    Posted by: {job.clientName || 'Client'}
                  </p>

                  <Link
                    to={`/job-details/${job.id}`}
                    state={{ job }}
                    className="btn btn-primary w-100 mt-auto"
                  >
                    View Details
                  </Link>

                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-5">
          <FaBriefcase size={40} className="text-muted mb-3" />

          <h5>No Jobs Found</h5>

          <p className="text-muted">
            {!showAllJobs && workerSkills.length === 0
              ? 'Add skills to your worker profile to find matching jobs.'
              : 'No open tasks are available matching your current filters.'}
          </p>

          {!showAllJobs && workerSkills.length === 0 && (
            <button
              type="button"
              className="btn btn-outline-success me-2"
              onClick={() => navigate('/profile')}
            >
              Update Profile
            </button>
          )}

          {search || category !== 'All' ? (
            <button
              type="button"
              className="btn btn-outline-secondary"
              onClick={() => {
                setSearch('');
                setCategory('All');
              }}
            >
              Clear Filters
            </button>
          ) : null}

          {!showAllJobs && (
            <button
              type="button"
              className="btn btn-outline-success ms-2"
              onClick={() => setShowAllJobs(true)}
            >
              Show All Jobs
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export default BrowseJobs;
