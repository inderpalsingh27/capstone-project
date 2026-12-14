const { Router } = require('express');
const c = require('../controllers/initiatives.controller');
const requireAuth = require('../middleware/auth.middleware');
const requireRole = require('../middleware/role.middleware');
const h = require('../utils/asyncHandler');

const router = Router();
router.use(requireAuth);
const admin = requireRole('welfare_admin');

router.get('/', h(c.list));
router.post('/', admin, h(c.create));
router.put('/:id', admin, h(c.update));
router.patch('/:id/status', admin, h(c.setStatus));
router.delete('/:id', admin, h(c.remove));
router.post('/:id/interest', requireRole('personnel'), h(c.interest));

module.exports = router;
