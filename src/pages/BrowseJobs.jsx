import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import {
  FaSearch,
  FaBriefcase
} from 'react-icons/fa';

import JobCard from '../components/JobCard';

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

  const searchInputRef = useRef(null);
  const navigate = useNavigate();

  const currentUser = readStorage('kaamCurrentUser', null);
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

  const filteredJobs = useMemo(() => {
    return jobs.filter(job => {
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
  }, [jobs, search, category, showAllJobs, workerSkills]);

  function focusSearch() {
    searchInputRef.current?.focus();
  }

  return (
    <div className="container py-5">

      <div className="text-center mb-5">
        <h2 className="fw-bold">Browse Jobs</h2>
        <p className="text-muted">
          Explore available tasks and find work that matches your skills.
        </p>
      </div>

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

      <div className="row g-3 mb-4">
        <div className="col-md-8">
          <div className="input-group">
            <span className="input-group-text">
              <FaSearch />
            </span>

            <input
              ref={searchInputRef}
              type="text"
              className="form-control"
              placeholder="Search jobs by title or description..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />

            <button
              type="button"
              className="btn btn-outline-success"
              onClick={focusSearch}
            >
              Focus Search
            </button>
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

      <div className="d-flex justify-content-between align-items-center mb-4">
        <h5 className="fw-bold mb-0">Available Tasks</h5>

        <span className="text-muted">
          {filteredJobs.length} Jobs Found
        </span>
      </div>

      {filteredJobs.length > 0 ? (
        <div className="row g-4">
          {filteredJobs.map(job => (
            <JobCard
              key={job.id || job._id}
              job={job}
              workerSkills={workerSkills}
              currentUser={currentUser}
            />
          ))}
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

          {(search || category !== 'All') && (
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
          )}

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
