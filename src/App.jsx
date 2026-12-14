
import { Routes, Route, Outlet } from 'react-router-dom';

import Navbar from './components/Navbar';
import Footer from './components/Footer';
import DashboardLayout from './components/DashboardLayout';

// Public Pages
import Home from './pages/Home';
import Login from './pages/Login';
import Signup from './pages/Signup';
import ForgotPassword from './pages/ForgotPassword';
import About from './pages/About';
import Contact from './pages/Contact';
import Services from './pages/Services';

// Client Pages
import ClientDashboard from './pages/ClientDashboard';
import ClientTasks from './pages/ClientTasks';
import ClientOffers from './pages/ClientOffers';
import ClientPayments from './pages/ClientPayments';

// Worker Pages
import WorkerDashboard from './pages/WorkerDashboard';
import WorkerJobs from './pages/WorkerJobs';
import WorkerOffers from './pages/WorkerOffers';
import WorkerEarnings from './pages/WorkerEarnings';
import WorkerPayments from './pages/WorkerPayments';
import WorkerReviews from './pages/WorkerReviews';

// Admin Pages
import AdminDashboard from './pages/AdminDashboard';
import AdminPayments from './pages/AdminPayments';

// Shared Pages
import PostTask from './pages/PostTask';
import BrowseJobs from './pages/BrowseJobs';
import BrowseWorkers from './pages/BrowseWorkers';
import SendOffer from './pages/SendOffer';
import JobDetails from './pages/JobDetails';
import Profile from './pages/Profile';
import SavedJobs from './pages/SavedJobs';
import NotFound from './pages/NotFound';

function PublicLayout() {
  return (
    <>
      <Navbar />
      <Outlet />
      <Footer />
    </>
  );
}

function App() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/services" element={<Services />} />
      </Route>

      <Route element={<DashboardLayout />}>
        {/* Client */}
        <Route path="/client-dashboard" element={<ClientDashboard />} />
        <Route path="/client-tasks" element={<ClientTasks />} />
        <Route path="/client-offers" element={<ClientOffers />} />
        <Route path="/client-payments" element={<ClientPayments />} />
        <Route path="/post-task" element={<PostTask />} />
        <Route path="/browse-workers" element={<BrowseWorkers />} />

        {/* Worker */}
        <Route path="/worker-dashboard" element={<WorkerDashboard />} />
        <Route path="/worker-jobs" element={<WorkerJobs />} />
        <Route path="/worker-offers" element={<WorkerOffers />} />
        <Route path="/worker-earnings" element={<WorkerEarnings />} />
        <Route path="/worker-payments" element={<WorkerPayments />} />
        <Route path="/worker-reviews" element={<WorkerReviews />} />
        <Route path="/browse-jobs" element={<BrowseJobs />} />
        <Route path="/saved-jobs" element={<SavedJobs />} />
        <Route path="/job-details/:jobId" element={<JobDetails />} />
        <Route path="/send-offer" element={<SendOffer />} />

        {/* Admin */}
        <Route path="/admin-dashboard" element={<AdminDashboard />} />
        <Route path="/admin-payments" element={<AdminPayments />} />

        {/* Shared */}
        <Route path="/profile" element={<Profile />} />
      </Route>
      <Route path='*' element={<NotFound />} />
    </Routes>
  );
}

export default App;




