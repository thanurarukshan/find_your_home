import express from 'express';
import { placeBid, getBidsByProperty, getMyBids, acceptBid, rejectBid } from '../controllers/bidController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';

const router = express.Router();

// @route   POST api/bids
// @desc    Place a bid
// @access  Private
router.post('/', authMiddleware, placeBid);

// @route   GET api/bids/property/:propertyId
// @desc    Get bids for a property
// @access  Public
router.get('/property/:propertyId', getBidsByProperty);

// @route   GET api/bids/my-bids
// @desc    Get my bids
// @access  Private
router.get('/my-bids', authMiddleware, getMyBids);

// @route   PUT api/bids/:id/accept
// @desc    Accept a bid
// @access  Private
router.put('/:id/accept', authMiddleware, acceptBid);

// @route   PUT api/bids/:id/reject
// @desc    Reject a bid
// @access  Private
router.put('/:id/reject', authMiddleware, rejectBid);

export default router;
