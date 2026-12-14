const { Router } = require('express');
const c = require('../controllers/admin.controller');
const audit = require('../controllers/audit.controller');
const requireAuth = require('../middleware/auth.middleware');
const requireRole = require('../middleware/role.middleware');
const h = require('../utils/asyncHandler');

const router = Router();
router.use(requireAuth, requireRole('welfare_admin'));

router.get('/overview', h(c.overview));
router.get('/flags', h(c.flags));
router.get('/reports', h(c.report));
router.get('/audit', h(audit.list));

module.exports = router;
