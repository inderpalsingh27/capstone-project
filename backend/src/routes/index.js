const { Router } = require('express');

const authRoutes = require('./auth.routes');
const userRoutes = require('./users.routes');
const assessmentRoutes = require('./assessments.routes');
const aiRoutes = require('./ai.routes');
const dashboardRoutes = require('./dashboard.routes');
const adminRoutes = require('./admin.routes');
const initiativeRoutes = require('./initiatives.routes');
const notificationRoutes = require('./notifications.routes');

const router = Router();

// Module routes (handlers to be implemented later)
router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/assessments', assessmentRoutes);
router.use('/ai', aiRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/admin', adminRoutes);
router.use('/initiatives', initiativeRoutes);
router.use('/notifications', notificationRoutes);

module.exports = router;
