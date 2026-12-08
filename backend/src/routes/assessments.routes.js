const { Router } = require('express');

const router = Router();

// TODO: implement assessments endpoints
router.get('/', (_req, res) => {
  res.json({ module: 'assessments', status: 'not implemented yet' });
});

module.exports = router;
