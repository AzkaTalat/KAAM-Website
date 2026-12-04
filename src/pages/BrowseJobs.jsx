
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import {
  FaSearch,
  FaBriefcase,
  FaCalendarAlt,
  FaMoneyBillWave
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

function BrowseJobs() {
  const [jobs, setJobs] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');

  const navigate = useNavigate();
  const currentUser = readStorage('kaamCurrentUser', null);

  useEffect(() => {
    if (!currentUser?.email) {
      navigate('/login');
      return;
    }

    const savedTasks = readStorage('kaamTasks', []);
    setJobs(Array.isArray(savedTasks) ? savedTasks : []);
  }, []);

  const filteredJobs = jobs.filter((job) => {
    if (job.status !== 'Open') return false;

    const title = (job.title || '').toLowerCase();
    const description = (job.description || '').toLowerCase();
    const searchText = search.trim().toLowerCase();

    const matchesSearch =
      title.includes(searchText) ||
      description.includes(searchText);

    const matchesCategory =
      category === 'All' || job.category === category;

    return matchesSearch && matchesCategory;
  });

  return (
    <div className="container py-5">

      <div className="text-center mb-5">
        <h2 className="fw-bold">Browse Jobs</h2>

        <p className="text-muted">
          Explore available tasks and find work that matches your skills.
        </p>
      </div>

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
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="col-md-4">
          <select
            className="form-select"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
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
          {filteredJobs.map((job) => {
            const isOwnTask =
              job.clientEmail?.toLowerCase() ===
              currentUser?.email?.toLowerCase();

            return (
              <div className="col-md-6 col-lg-4" key={job.id}>
                <div className="card h-100 border-0 shadow-sm p-3">

                  <div className="d-flex justify-content-between mb-3">
                    <span className={`badge ${isOwnTask ? 'bg-secondary' : 'bg-success'}`}>
                      {isOwnTask ? 'Your Task' : 'Open'}
                    </span>

                    <FaBriefcase
                      className="text-success"
                      size={20}
                    />
                  </div>

                  <h5 className="fw-bold">{job.title}</h5>

                  <p className="text-muted small">
                    {job.category}
                  </p>

                  <p>{job.description}</p>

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

                  <p className="text-muted small mb-3">
                    Posted by: {job.clientName || 'Client'}
                  </p>

                  {isOwnTask ? (
                    <button
                      type="button"
                      className="btn btn-secondary w-100 mt-auto"
                      disabled
                    >
                      Your Posted Task
                    </button>
                  ) : (
                    <Link
                      to="/send-offer"
                      state={{ job }}
                      className="btn btn-primary w-100 mt-auto"
                    >
                      View & Send Offer
                    </Link>
                  )}

                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-5">
          <FaBriefcase
            size={40}
            className="text-muted mb-3"
          />

          <h5>No Jobs Found</h5>

          <p className="text-muted">
            No open tasks are available matching your search.
          </p>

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
        </div>
      )}

    </div>
  );
}

export default BrowseJobs;
