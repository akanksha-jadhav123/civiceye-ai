const express = require('express');
const { requireAuth } = require('../../middleware/auth');
const { requireRole } = require('../../middleware/rbac');
const ctrl = require('./controller');

const router = express.Router();
router.use(requireAuth, requireRole('WORKER'));

router.get('/assignments', ctrl.getAssignments);
router.patch('/assignments/:id/status', ctrl.updateStatus);

module.exports = router;