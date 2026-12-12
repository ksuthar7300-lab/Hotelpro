const router = require('express').Router();
const c = require('../controllers/bookingController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.post('/', c.create);
router.get('/mine', c.mine);
router.get('/', authorize('staff', 'admin'), c.list);
router.get('/:id', c.get);
router.patch('/:id/cancel', c.cancel);
router.patch('/:id/status', authorize('staff', 'admin'), c.updateStatus);

module.exports = router;
