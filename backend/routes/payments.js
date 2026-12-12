const router = require('express').Router();
const c = require('../controllers/paymentController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.get('/', authorize('staff', 'admin'), c.list);
router.post('/booking/:bookingId/pay', c.pay);
router.post('/:id/refund', authorize('staff', 'admin'), c.refund);

module.exports = router;
