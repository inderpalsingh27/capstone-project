const { Router } = require('express');
const c = require('../controllers/assessments.controller');
const requireAuth = require('../middleware/auth.middleware');
const requireRole = require('../middleware/role.middleware');
const { aiLimiter } = require('../middleware/rateLimit');
const h = require('../utils/asyncHandler');

const router = Router();
router.use(requireAuth, requireRole('personnel'));

router.get('/', h(c.list));
router.post('/', aiLimiter, h(c.create));
router.get('/:id', h(c.get));

module.exports = router;
