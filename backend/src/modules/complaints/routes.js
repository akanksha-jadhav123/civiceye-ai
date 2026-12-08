const express = require('express');
const { requireAuth } = require('../../middleware/auth');
const { requireRole } = require('../../middleware/rbac');
const { validateBody, validateQuery } = require('../../middleware/validate');
const { createComplaintSchema, listMineSchema } = require('./validators');
const ctrl = require('./controller');

const router = express.Router();
router.post('/', requireAuth, requireRole('CITIZEN'), validateBody(createComplaintSchema), ctrl.create);
router.get('/my', requireAuth, requireRole('CITIZEN'), validateQuery(listMineSchema), ctrl.listMine);
router.get('/:id', requireAuth, ctrl.getOne);
router.post('/:id/reopen', requireAuth, requireRole('CITIZEN'), ctrl.reopen);
router.post('/:id/feedback', requireAuth, requireRole('CITIZEN'), ctrl.feedback);

module.exports = router;