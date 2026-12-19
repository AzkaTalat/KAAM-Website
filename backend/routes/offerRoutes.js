
const express = require('express');
const router = express.Router();

const {
  createOffer,
  getMyOffers,
  getReceivedOffers,
  updateOfferStatus
} = require('../controllers/offerController');

const { protect } = require('../middleware/authMiddleware');

// All offer routes require login
router.use(protect);

// Worker submits an offer
router.post('/', createOffer);

// Worker gets their submitted offers
router.get('/my-offers', getMyOffers);

// Client gets offers received on their tasks
router.get('/received', getReceivedOffers);

// Client accepts or rejects an offer
router.put('/:id/status', updateOfferStatus);

module.exports = router;
