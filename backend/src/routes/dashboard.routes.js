const { Router } = require('express');
const c = require('../controllers/dashboard.controller');
const requireAuth = require('../middleware/auth.middleware');
const requireRole = require('../middleware/role.middleware');
const h = require('../utils/asyncHandler');

const router = Router();
router.use(requireAuth, requireRole('personnel'));

router.get('/me', h(c.me));

module.exports = router;
