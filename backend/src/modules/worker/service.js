const { pool } = require('../../config/db');
const { canTransition } = require('../../domain/statusMachine');
const { getIo } = require('../../realtime/socket');

async function getMyAssignments(userId) {
  const [rows] = await pool.query(
    `SELECT a.id AS assignment_id, a.status AS assignment_status, 
            c.id, c.ticket_no, c.title, c.description, c.address, c.latitude, c.longitude, c.status AS complaint_status,
            (SELECT url FROM complaint_images WHERE complaint_id = c.id AND kind = 'REPORT' LIMIT 1) AS before_image
       FROM assignments a
       JOIN complaints c ON c.id = a.complaint_id
       JOIN workers w ON w.id = a.worker_id
      WHERE w.user_id = ? AND a.status IN ('ASSIGNED', 'ACCEPTED', 'IN_PROGRESS', 'COMPLETED')
      ORDER BY a.created_at DESC`,
    [userId]
  );
  return rows;
}

async function updateAssignmentStatus(assignmentId, userId, newStatus, remarks, imageUrl) {
  const [rows] = await pool.query(
    `SELECT a.*, c.status AS complaint_status, c.id AS complaint_id 
       FROM assignments a
       JOIN workers w ON w.id = a.worker_id
       JOIN complaints c ON c.id = a.complaint_id
      WHERE a.id = ? AND w.user_id = ? LIMIT 1`,
    [assignmentId, userId]
  );
  
  const assignment = rows[0];
  if (!assignment) {
    const e = new Error('Assignment not found'); e.status = 404; throw e;
  }

  // Handle Rejection logic
  if (newStatus === 'REJECTED') {
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();
      await conn.query('UPDATE assignments SET status = ?, rejection_reason = ? WHERE id = ?', [newStatus, remarks, assignmentId]);
      await conn.query(`UPDATE complaints SET status = 'APPROVED' WHERE id = ?`, [assignment.complaint_id]);
      await conn.query(
        `INSERT INTO status_history (complaint_id, from_status, to_status, changed_by, remarks) VALUES (?, ?, 'APPROVED', ?, ?)`,
        [assignment.complaint_id, assignment.complaint_status, userId, `Worker rejected: ${remarks}`]
      );
      await conn.commit();

      // Notify Admins
      getIo().to('admins').emit('notification', {
        title: 'Task Rejected',
        message: `Worker rejected Ticket #${assignment.complaint_id}. Reason: ${remarks}`,
        type: 'WARNING'
      });
      return { success: true };
    } catch (e) {
      await conn.rollback();
      throw e;
    } finally {
      conn.release();
    }
  }

  // Handle Normal Status Updates
  const complaintStatusMap = {
    'ACCEPTED': 'ACCEPTED',
    'IN_PROGRESS': 'IN_PROGRESS',
    'COMPLETED': 'RESOLUTION_SUBMITTED'
  };

  const newComplaintStatus = complaintStatusMap[newStatus];
  if (!canTransition(assignment.complaint_status, newComplaintStatus, 'WORKER')) {
    const e = new Error(`Illegal transition`); e.status = 400; throw e;
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    await conn.query('UPDATE assignments SET status = ? WHERE id = ?', [newStatus, assignmentId]);
    await conn.query('UPDATE complaints SET status = ? WHERE id = ?', [newComplaintStatus, assignment.complaint_id]);

    if (newStatus === 'COMPLETED' && imageUrl) {
      await conn.query(
        `INSERT INTO complaint_images (complaint_id, url, kind, uploaded_by) VALUES (?, ?, 'AFTER', ?)`,
        [assignment.complaint_id, imageUrl, userId]
      );
    }

    await conn.query(
      `INSERT INTO status_history (complaint_id, from_status, to_status, changed_by, remarks)
       VALUES (?, ?, ?, ?, ?)`,
      [assignment.complaint_id, assignment.complaint_status, newComplaintStatus, userId, remarks || `Worker marked as ${newStatus}`]
    );

    await conn.commit();

    if (newStatus === 'COMPLETED') {
      getIo().to('admins').emit('notification', {
        title: 'Resolution Submitted',
        message: `Worker has submitted proof for Ticket #${assignment.complaint_id}. Please verify.`,
        type: 'SUCCESS'
      });
    }

    return { success: true };
  } catch (e) {
    await conn.rollback();
    throw e;
  } finally {
    conn.release();
  }
}

module.exports = { getMyAssignments, updateAssignmentStatus };