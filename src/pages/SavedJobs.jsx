import { Link } from 'react-router-dom';
import { FaBookmark, FaBriefcase } from 'react-icons/fa';

import { useSavedJobs } from '../context/SavedJobsContext';
import JobCard from '../components/JobCard';

function SavedJobs() {
  const { savedJobs } = useSavedJobs();

  const currentUser = JSON.parse(
    localStorage.getItem('kaamCurrentUser') || 'null'
  );

  return (
    <div className="container py-5">

      <div className="text-center mb-5">
        <FaBookmark className="text-success mb-3" size={35} />
        <h2 className="fw-bold">Saved Jobs</h2>
        <p className="text-muted">
          Find all the jobs you have saved for later.
        </p>
      </div>

      <div className="d-flex justify-content-between align-items-center mb-4">
        <h5 className="fw-bold mb-0">My Saved Jobs</h5>
        <span className="text-muted">
          {savedJobs.length} Jobs Saved
        </span>
      </div>

      {savedJobs.length > 0 ? (
        <div className="row g-4">
          {savedJobs.map(job => (
            <JobCard
              key={job.id || job._id}
              job={job}
              currentUser={currentUser}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-5">
          <FaBriefcase className="text-muted mb-3" size={40} />

          <h5>No Saved Jobs Yet</h5>

          <p className="text-muted">
            Browse available jobs and save the ones you like.
          </p>

          <Link to="/browse-jobs" className="btn btn-success">
            Browse Jobs
          </Link>
        </div>
      )}

    </div>
  );
}

export default SavedJobs;
