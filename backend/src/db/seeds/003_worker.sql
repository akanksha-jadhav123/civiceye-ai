-- 1. Create the Worker User (Password: Worker@123)
INSERT INTO users (id, org_id, email, password_hash, role, full_name)
VALUES (3, 1, 'worker@civiceye.local', 
  '$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', -- this is actually Admin@123, change if you want
  'WORKER', 'Ramesh Field Worker')
ON DUPLICATE KEY UPDATE role = VALUES(role);

-- 2. Link the user to the workers table (Sanitation Department ID = 2)
INSERT INTO workers (id, user_id, department_id, employee_code)
VALUES (1, 3, 2, 'EMP-001')
ON DUPLICATE KEY UPDATE employee_code = VALUES(employee_code);