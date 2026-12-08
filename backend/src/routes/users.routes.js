const { Router } = require('express');

const router = Router();

// TODO: implement users endpoints
router.get('/', (_req, res) => {
  res.json({ module: 'users', status: 'not implemented yet' });
});

module.exports = router;
