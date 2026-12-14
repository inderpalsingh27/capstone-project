const { Router } = require('express');
const c = require('../controllers/notifications.controller');
const requireAuth = require('../middleware/auth.middleware');
const h = require('../utils/asyncHandler');

const router = Router();
router.use(requireAuth);

router.get('/', h(c.list));
router.patch('/:id/read', h(c.read));

module.exports = router;
