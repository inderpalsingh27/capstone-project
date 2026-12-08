const { Router } = require('express');

const router = Router();

// TODO: implement auth endpoints
router.get('/', (_req, res) => {
  res.json({ module: 'auth', status: 'not implemented yet' });
});

module.exports = router;
