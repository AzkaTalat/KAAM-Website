
const express = require('express');
const router = express.Router();

const {
  createReview,
  getMyReviews,
  getTaskReview
} = require('../controllers/reviewController');

const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.post('/', createReview);
router.get('/my-reviews', getMyReviews);
router.get('/task/:taskId', getTaskReview);

module.exports = router;
