
import {
  FaTools,
  FaLaptopCode,
  FaPaintBrush,
  FaBroom,
  FaTruck,
  FaWrench,
  FaUsers,
  FaHandshake
} from 'react-icons/fa';

const services = [
  {
    icon: <FaTools />,
    title: 'Home Services',
    description: 'Find skilled workers for everyday home maintenance and repair tasks.'
  },
  {
    icon: <FaLaptopCode />,
    title: 'IT & Technology',
    description: 'Connect with professionals for computer, software and technical work.'
  },
  {
    icon: <FaPaintBrush />,
    title: 'Design & Creative',
    description: 'Find creative professionals for graphic design and other design projects.'
  },
  {
    icon: <FaBroom />,
    title: 'Cleaning Services',
    description: 'Find workers for home and office cleaning requirements.'
  },
  {
    icon: <FaTruck />,
    title: 'Moving & Delivery',
    description: 'Get help with moving, transportation and delivery tasks.'
  },
  {
    icon: <FaWrench />,
    title: 'Repair & Maintenance',
    description: 'Connect with workers for different repair and maintenance jobs.'
  }
];

function Services() {
  return (
    <div className="container py-5">

      <div className="text-center mb-5">
        <h1 className="fw-bold">Our Services</h1>
        <p className="text-secondary">
          Discover services and connect with skilled workers through KAAM.
        </p>
      </div>

      <div className="row g-4">
        {services.map((service, index) => (
          <div className="col-md-6 col-lg-4" key={index}>
            <div className="card border-0 shadow-sm rounded-4 p-4 h-100">

              <div
                className="rounded-3 p-3 d-inline-flex align-items-center justify-content-center"
                style={{
                  background: '#E8F5EE',
                  color: '#0F9D6A',
                  fontSize: '28px',
                  width: '65px',
                  height: '65px'
                }}
              >
                {service.icon}
              </div>

              <h4 className="fw-bold mt-3">
                {service.title}
              </h4>

              <p className="text-secondary mb-0">
                {service.description}
              </p>

            </div>
          </div>
        ))}
      </div>

      <div
        className="rounded-4 p-5 text-center mt-5"
        style={{
          background: '#132F3F',
          color: '#FFFFFF'
        }}
      >
        <FaUsers size={38} style={{ color: '#0F9D6A' }} />

        <h2 className="fw-bold mt-3">
          Work Together with KAAM
        </h2>

        <p className="text-light">
          Find opportunities, share your skills and connect with clients.
        </p>

        <FaHandshake size={28} style={{ color: '#0F9D6A' }} />
      </div>

    </div>
  );
}

export default Services;
