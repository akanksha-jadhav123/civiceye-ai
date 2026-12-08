const asyncHandler = require('../../utils/asyncHandler');
const svc = require('./service');

const create = asyncHandler(async (req, res) => {
  const complaint = await svc.createComplaint(req.user.id, req.user.org_id ?? 1, req.body);
  res.status(201).json({ success: true, data: { complaint } });
});

const listMine = asyncHandler(async (req, res) => {
  const result = await svc.listMyComplaints(req.user.id, req.query);
  res.json({ success: true, data: result });
});

const getOne = asyncHandler(async (req, res) => {
  const complaint = await svc.getComplaintById(req.params.id);
  if (!complaint) return res.status(404).json({ success: false, error: 'Complaint not found' });
  if (complaint.citizen_id !== req.user.id && req.user.role !== 'ADMIN') return res.status(403).json({ success: false, error: 'Forbidden' });
  res.json({ success: true, data: { complaint } });
});

const reopen = asyncHandler(async (req, res) => {
  const { reason } = req.body;
  const updated = await svc.transitionStatus(Number(req.params.id), req.user.role, 'REOPENED', req.user.id, reason || 'Citizen reopened issue');
  res.json({ success: true, data: { complaint: updated } });
});

const feedback = asyncHandler(async (req, res) => {
  const { rating, comment } = req.body;
  await svc.submitFeedback(req.user.id, Number(req.params.id), rating, comment);
  res.json({ success: true, data: { message: 'Feedback submitted' } });
});

module.exports = { create, listMine, getOne, reopen, feedback };