const router = require('express').Router();
const { stats } = require('../controllers/dashboardController');
const { protect, authorize } = require('../middleware/auth');

router.get('/stats', protect, authorize('staff', 'admin'), stats);

module.exports = router;
