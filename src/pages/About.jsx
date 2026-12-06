
import { FaBriefcase, FaUsers, FaHandshake, FaBullseye } from 'react-icons/fa';

function About() {
  return (
    <div className="container py-5">
      <div className="text-center mb-5">
        <h1 className="fw-bold">About KAAM</h1>
        <p className="text-secondary">
          Connecting clients with skilled workers through one platform.
        </p>
      </div>

      <div className="row align-items-center g-4">
        <div className="col-md-6">
          <h2 className="fw-bold">Who We Are</h2>
          <p className="text-secondary">
            KAAM is a service marketplace platform designed to connect
            people who need services with workers who have the skills
            to complete those tasks.
          </p>
          <p className="text-secondary">
            Our platform makes it easier to post tasks, explore available
            jobs, submit offers and manage work opportunities.
          </p>
        </div>

        <div className="col-md-6">
          <div
            className="rounded-4 p-5 text-center"
            style={{ background: '#E8F5EE', color: '#132F3F' }}
          >
            <FaBriefcase size={65} style={{ color: '#0F9D6A' }} />
            <h2 className="fw-bold mt-3">KAAM.</h2>
            <p className="mb-0">Connecting Skills with Opportunities</p>
          </div>
        </div>
      </div>

      <div className="row g-4 mt-5">
        <div className="col-md-4">
          <div className="card border-0 shadow-sm rounded-4 p-4 h-100">
            <FaBullseye size={30} style={{ color: '#0F9D6A' }} />
            <h4 className="fw-bold mt-3">Our Mission</h4>
            <p className="text-secondary mb-0">
              To make finding and offering services simple and accessible.
            </p>
          </div>
        </div>

        <div className="col-md-4">
          <div className="card border-0 shadow-sm rounded-4 p-4 h-100">
            <FaUsers size={30} style={{ color: '#0F9D6A' }} />
            <h4 className="fw-bold mt-3">Our Community</h4>
            <p className="text-secondary mb-0">
              Bringing clients and skilled workers together.
            </p>
          </div>
        </div>

        <div className="col-md-4">
          <div className="card border-0 shadow-sm rounded-4 p-4 h-100">
            <FaHandshake size={30} style={{ color: '#0F9D6A' }} />
            <h4 className="fw-bold mt-3">Our Goal</h4>
            <p className="text-secondary mb-0">
              Creating a convenient platform for work opportunities.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default About;
