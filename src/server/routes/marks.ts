import { Router } from 'express';
import { db } from '../db.js';
import { authenticate, AuthRequest } from '../middleware/auth.js';

export const marksRouter = Router();

marksRouter.use(authenticate);

marksRouter.get('/', (req: AuthRequest, res) => {
  const userId = req.user!.userId;
  const marks = db.prepare(`
    SELECT m.*, s.name as subject_name, s.code as subject_code
    FROM marks m
    JOIN subjects s ON m.subject_id = s.id
    WHERE m.user_id = ?
  `).all(userId);
  res.json(marks);
});

marksRouter.post('/', (req: AuthRequest, res) => {
  const userId = req.user!.userId;
  const { subject_id, exam_type, marks_obtained, total_marks } = req.body;
  
  try {
    const stmt = db.prepare(`
      INSERT INTO marks (user_id, subject_id, exam_type, marks_obtained, total_marks)
      VALUES (?, ?, ?, ?, ?)
      ON CONFLICT(user_id, subject_id, exam_type) DO UPDATE SET 
        marks_obtained = excluded.marks_obtained,
        total_marks = excluded.total_marks
    `);
    stmt.run(userId, subject_id, exam_type, marks_obtained, total_marks);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to save marks' });
  }
});
