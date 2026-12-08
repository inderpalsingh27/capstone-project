const { Router } = require('express');

const router = Router();

// TODO: implement notifications endpoints
router.get('/', (_req, res) => {
  res.json({ module: 'notifications', status: 'not implemented yet' });
});

module.exports = router;
