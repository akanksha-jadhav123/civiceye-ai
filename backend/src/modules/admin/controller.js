const asyncHandler = require('../../utils/asyncHandler');
const adminSvc = require('./service');
const complaintSvc = require('../complaints/service');

const getDashboard = asyncHandler(async (req, res) => {
  const stats = await adminSvc.getDashboardStats();
  res.json({ success: true, data: { stats } });
});

const listComplaints = asyncHandler(async (req, res) => {
  const result = await adminSvc.getAllComplaints(req.query);
  res.json({ success: true, data: result });
});

const updateStatus = asyncHandler(async (req, res) => {
  const { status, remarks } = req.body;
  const updated = await complaintSvc.transitionStatus(Number(req.params.id), req.user.role, status, req.user.id, remarks);
  res.json({ success: true, data: { complaint: updated } });
});

const listWorkers = asyncHandler(async (req, res) => {
  const workers = await adminSvc.getAvailableWorkers();
  res.json({ success: true, data: { workers } });
});

const assign = asyncHandler(async (req, res) => {
  const { worker_id } = req.body;
  await adminSvc.assignWorker(Number(req.params.id), Number(worker_id), req.user.id);
  res.json({ success: true, data: { message: 'Assigned successfully' } });
});

module.exports = { getDashboard, listComplaints, updateStatus, listWorkers, assign };