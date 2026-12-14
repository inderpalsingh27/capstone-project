const express = require('express');
const c = require('../controllers/ai.controller');
const assessments = require('../controllers/assessments.controller');
const requireAuth = require('../middleware/auth.middleware');
const requireRole = require('../middleware/role.middleware');
const { aiLimiter } = require('../middleware/rateLimit');
const h = require('../utils/asyncHandler');

const router = express.Router();
router.use(requireAuth, requireRole('personnel'), aiLimiter);

router.post('/assistant', h(c.assistant));
router.post('/analyze/:id', h(assessments.reanalyze));
router.post('/voice-tone', express.raw({ type: 'audio/*', limit: '5mb' }), h(c.voiceTone));

module.exports = router;
