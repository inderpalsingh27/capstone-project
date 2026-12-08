const { Router } = require('express');

const router = Router();

// TODO: implement ai endpoints
router.get('/', (_req, res) => {
  res.json({ module: 'ai', status: 'not implemented yet' });
});

module.exports = router;
