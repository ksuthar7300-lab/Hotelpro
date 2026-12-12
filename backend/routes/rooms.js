const router = require('express').Router();
const c = require('../controllers/roomController');
const { protect, authorize } = require('../middleware/auth');

router.get('/', c.list);
router.get('/all', protect, authorize('staff', 'admin'), c.listAll);
router.get('/:id', c.get);
router.post('/', protect, authorize('staff', 'admin'), c.create);
router.put('/:id', protect, authorize('staff', 'admin'), c.update);
router.delete('/:id', protect, authorize('admin'), c.remove);

module.exports = router;
