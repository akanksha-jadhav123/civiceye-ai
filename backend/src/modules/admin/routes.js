const express = require('express');
const { requireAuth } = require('../../middleware/auth');
const { requireRole } = require('../../middleware/rbac');
const ctrl = require('./controller');

const router = express.Router();
router.use(requireAuth, requireRole('ADMIN', 'DEPT_MANAGER'));

router.get('/dashboard', ctrl.getDashboard);
router.get('/complaints', ctrl.listComplaints);
router.patch('/complaints/:id/status', ctrl.updateStatus);
router.get('/workers', ctrl.listWorkers);
router.post('/complaints/:id/assign', ctrl.assign);

module.exports = router;