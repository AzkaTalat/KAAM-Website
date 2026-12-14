import { Link } from 'react-router-dom';
import { FaExclamationCircle } from 'react-icons/fa';

function NotFound() {
  return (
    <div className="container py-5 text-center">
      <FaExclamationCircle
        size={65}
        className="text-success mb-4"
      />

      <h1 className="display-3 fw-bold">404</h1>

      <h2 className="fw-bold mb-3">Page Not Found</h2>

      <p className="text-muted mb-4">
        Sorry! The page you are looking for does not exist.
      </p>

      <Link to="/" className="btn btn-success px-4">
        Go to Home
      </Link>
    </div>
  );
}

export default NotFound;
