const router = require('express').Router();
const c = require('../controllers/userController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect, authorize('admin'));

router.get('/', c.list);
router.post('/', c.create);
router.patch('/:id', c.update);

module.exports = router;
