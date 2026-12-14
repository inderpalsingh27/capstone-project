const { Router } = require('express');
const c = require('../controllers/users.controller');
const requireAuth = require('../middleware/auth.middleware');
const requireRole = require('../middleware/role.middleware');
const h = require('../utils/asyncHandler');

const router = Router();
router.use(requireAuth);

router.get('/me', h(c.me));
router.put('/me', h(c.updateMe));
router.delete('/me', requireRole('personnel'), h(c.deleteMe));

module.exports = router;
