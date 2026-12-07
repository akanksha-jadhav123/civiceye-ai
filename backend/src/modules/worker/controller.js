const asyncHandler = require('../../utils/asyncHandler');
const svc = require('./service');

const getAssignments = asyncHandler(async (req, res) => {
  const items = await svc.getMyAssignments(req.user.id);
  res.json({ success: true, data: { items } });
});

const updateStatus = asyncHandler(async (req, res) => {
  const { status, remarks, image_url } = req.body;
  await svc.updateAssignmentStatus(req.params.id, req.user.id, status, remarks, image_url);
  res.json({ success: true, data: { message: 'Status updated' } });
});

module.exports = { getAssignments, updateStatus };