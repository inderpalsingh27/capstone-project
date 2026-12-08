const { Router } = require('express');

const router = Router();

// TODO: implement initiatives endpoints
router.get('/', (_req, res) => {
  res.json({ module: 'initiatives', status: 'not implemented yet' });
});

module.exports = router;
