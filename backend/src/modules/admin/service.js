const { pool } = require('../../config/db');

async function getDashboardStats() {
  const [statusRows] = await pool.query(`SELECT status, COUNT(*) AS count FROM complaints GROUP BY status`);
  const [totalRows] = await pool.query(`SELECT COUNT(*) AS total, SUM(CASE WHEN priority = 'CRITICAL' THEN 1 ELSE 0 END) AS critical FROM complaints`);
  const stats = { total: totalRows[0].total || 0, critical: Number(totalRows[0].critical) || 0, byStatus: {} };
  statusRows.forEach(row => stats.byStatus[row.status] = row.count);
  return stats;
}

async function getAllComplaints({ status, category, page = 1, pageSize = 100 }) {
  const offset = (page - 1) * pageSize;
  const params = [];
  let where = 'WHERE 1=1';
  if (status) { where += ' AND c.status = ?'; params.push(status); }
  if (category) { where += ' AND c.category_confirmed = ?'; params.push(category); }

  const [rows] = await pool.query(
    `SELECT c.id, c.ticket_no, c.title, c.status, c.priority, c.category_confirmed, 
            c.category_ai, c.created_at, c.latitude, c.longitude, c.address,
            u.full_name AS citizen_name
       FROM complaints c JOIN users u ON u.id = c.citizen_id ${where} ORDER BY c.created_at DESC LIMIT ? OFFSET ?`,
    [...params, pageSize, offset]
  );
  const [countRows] = await pool.query(`SELECT COUNT(*) AS total FROM complaints c ${where}`, params);
  return { items: rows, total: countRows[0].total, page, pageSize };
}

async function getAvailableWorkers() {
  const [rows] = await pool.query(
    `SELECT w.id, u.full_name, d.name AS department_name 
     FROM workers w JOIN users u ON u.id = w.user_id 
     JOIN departments d ON d.id = w.department_id WHERE w.is_active = 1`
  );
  return rows;
}

async function assignWorker(complaintId, workerId, adminId) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    await conn.query(`UPDATE complaints SET status = 'ASSIGNED' WHERE id = ?`, [complaintId]);
    await conn.query(
      `INSERT INTO assignments (complaint_id, worker_id, assigned_by) VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE worker_id = VALUES(worker_id), status = 'ASSIGNED'`,
      [complaintId, workerId, adminId]
    );
    await conn.query(
      `INSERT INTO status_history (complaint_id, from_status, to_status, changed_by, remarks) 
       VALUES (?, 'APPROVED', 'ASSIGNED', ?, 'Admin assigned to worker')`,
      [complaintId, adminId]
    );
    await conn.commit();
  } catch (e) {
    await conn.rollback();
    throw e;
  } finally {
    conn.release();
  }
}

module.exports = { getDashboardStats, getAllComplaints, getAvailableWorkers, assignWorker };