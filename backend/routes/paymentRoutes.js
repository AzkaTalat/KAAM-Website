
const express = require('express');

const router = express.Router();

const { protect, adminOnly } = require('../middleware/authMiddleware');

const {
  createPayment,
  getMyPayments,
  confirmPayment,
  getAllPayments,
  verifyPayment,
  rejectPayment,
  getAdminPaymentStats
} = require('../controllers/paymentController');

// All payment routes require login
router.use(protect);

// Client and Worker routes
router.post('/', createPayment);
router.get('/my-payments', getMyPayments);
router.patch('/:id/confirm', confirmPayment);

// Admin routes
router.get('/admin/stats', adminOnly, getAdminPaymentStats);
router.get('/admin/all', adminOnly, getAllPayments);
router.patch('/:id/verify', adminOnly, verifyPayment);
router.patch('/:id/reject', adminOnly, rejectPayment);

module.exports = router;
