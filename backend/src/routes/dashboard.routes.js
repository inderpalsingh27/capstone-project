const { Router } = require('express');

const router = Router();

// TODO: implement dashboard endpoints
router.get('/', (_req, res) => {
  res.json({ module: 'dashboard', status: 'not implemented yet' });
});

module.exports = router;
