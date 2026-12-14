const { Router } = require('express');
const c = require('../controllers/auth.controller');
const requireAuth = require('../middleware/auth.middleware');
const { authLimiter, codeLimiter } = require('../middleware/rateLimit');
const h = require('../utils/asyncHandler');

const router = Router();

router.get('/units', h(c.units));
router.post('/register', authLimiter, h(c.register));
router.post('/login', authLimiter, h(c.login));
router.post('/verify-email', codeLimiter, h(c.verifyEmail));
router.post('/resend-verification', codeLimiter, h(c.resendVerification));
router.post('/forgot-password', codeLimiter, h(c.forgotPassword));
router.post('/reset-password', codeLimiter, h(c.resetPassword));
router.post('/change-password', requireAuth, authLimiter, h(c.changePassword));
router.post('/logout', requireAuth, h(c.logout));

module.exports = router;
