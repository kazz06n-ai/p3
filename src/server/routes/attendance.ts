import { Router } from 'express';
import { db } from '../db.js';
import { authenticate, AuthRequest } from '../middleware/auth.js';

export const attendanceRouter = Router();

attendanceRouter.use(authenticate);

attendanceRouter.get('/', (req: AuthRequest, res) => {
  const userId = req.user!.userId;
  const attendance = db.prepare(`
    SELECT a.*, s.name as subject_name, s.code as subject_code
    FROM attendance a
    JOIN subjects s ON a.subject_id = s.id
    WHERE a.user_id = ?
    ORDER BY a.date DESC
  `).all(userId);
  res.json(attendance);
});

attendanceRouter.post('/', (req: AuthRequest, res) => {
  const userId = req.user!.userId;
  const { subject_id, date, status } = req.body;
  
  try {
    const stmt = db.prepare(`
      INSERT INTO attendance (user_id, subject_id, date, status)
      VALUES (?, ?, ?, ?)
      ON CONFLICT(user_id, subject_id, date) DO UPDATE SET status = excluded.status
    `);
    stmt.run(userId, subject_id, date, status);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to mark attendance' });
  }
});

attendanceRouter.get('/summary', (req: AuthRequest, res) => {
  const userId = req.user!.userId;
  const summary = db.prepare(`
    SELECT 
      s.id, s.name, s.code,
      COUNT(CASE WHEN a.status = 'present' THEN 1 END) as present_count,
      COUNT(CASE WHEN a.status = 'absent' THEN 1 END) as absent_count,
      COUNT(a.id) as total_classes
    FROM subjects s
    LEFT JOIN attendance a ON s.id = a.subject_id AND a.user_id = ?
    GROUP BY s.id
  `).all(userId);
  
  const formatted = summary.map((s: any) => ({
    ...s,
    percentage: s.total_classes > 0 ? (s.present_count / s.total_classes) * 100 : 0
  }));
  
  res.json(formatted);
});
