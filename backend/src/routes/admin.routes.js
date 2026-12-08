const { Router } = require('express');

const router = Router();

// TODO: implement admin endpoints
router.get('/', (_req, res) => {
  res.json({ module: 'admin', status: 'not implemented yet' });
});

module.exports = router;
