
import { Link } from 'react-router-dom';
import {
  FaBriefcase,
  FaFacebook,
  FaInstagram,
  FaLinkedin
} from 'react-icons/fa';

function Footer() {
  return (
    <footer className="footer-section" id="footer">
      <div className="container py-5">
        <div className="row g-4">

          {/* Brand */}
          <div className="col-lg-4">
            <Link to="/" className="footer-brand text-decoration-none">
              <h3>
                <FaBriefcase className="me-2" />
                KAAM.
              </h3>
            </Link>

            <p>
              Connecting clients with skilled workers.
              Discover opportunities and grow together.
            </p>
          </div>

          {/* Quick Links */}
          <div className="col-md-4 col-lg-2">
            <h5>Quick Links</h5>

            <Link to="/">Home</Link>
            <Link to="/services">Services</Link>
            <Link to="/about">About</Link>
            <Link to="/contact">Contact</Link>
          </div>

          {/* Platform */}
          <div className="col-md-4 col-lg-3">
            <h5>Our Platform</h5>

            <Link to="/login">Find Work</Link>
            <Link to="/login">Hire Workers</Link>
            <Link to="/services">Explore Services</Link>
            <Link to="/signup">Get Started</Link>
          </div>

          {/* Social Links */}
          <div className="col-md-4 col-lg-3">
            <h5>Follow Us</h5>

            <div className="social-links">
              <span aria-label="Facebook">
                <FaFacebook />
              </span>

              <span aria-label="Instagram">
                <FaInstagram />
              </span>

              <span aria-label="LinkedIn">
                <FaLinkedin />
              </span>
            </div>

            <small className="text-secondary">
              Social media links coming soon.
            </small>
          </div>

        </div>

        <hr />

        <p className="copyright">
          © 2026 KAAM. All Rights Reserved.
        </p>
      </div>
    </footer>
  );
}

export default Footer;
