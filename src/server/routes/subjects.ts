import { Router } from 'express';
import { db } from '../db.js';
import { authenticate, AuthRequest } from '../middleware/auth.js';

export const subjectsRouter = Router();

subjectsRouter.use(authenticate);

// Get all subjects (global + user's custom subjects)
subjectsRouter.get('/', (req: AuthRequest, res) => {
  const userId = req.user!.userId;
  const subjects = db.prepare(`
    SELECT * FROM subjects 
    WHERE user_id IS NULL OR user_id = ?
    ORDER BY name ASC
  `).all(userId);
  res.json(subjects);
});

// Create a new custom subject
subjectsRouter.post('/', (req: AuthRequest, res) => {
  const userId = req.user!.userId;
  const { code, name, credits } = req.body;
  
  if (!code || !name || credits === undefined) {
    return res.status(400).json({ error: 'Code, name, and credits are required' });
  }

  try {
    const stmt = db.prepare(`
      INSERT INTO subjects (code, name, credits, user_id)
      VALUES (?, ?, ?, ?)
    `);
    const info = stmt.run(code, name, credits, userId);
    res.json({ id: info.lastInsertRowid, code, name, credits, user_id: userId });
  } catch (error: any) {
    if (error.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      res.status(400).json({ error: 'A subject with this code already exists' });
    } else {
      res.status(500).json({ error: 'Failed to create subject' });
    }
  }
});

// Delete a custom subject
subjectsRouter.delete('/:id', (req: AuthRequest, res) => {
  const userId = req.user!.userId;
  const subjectId = req.params.id;
  
  try {
    // Only allow deleting if it belongs to the user
    const stmt = db.prepare('DELETE FROM subjects WHERE id = ? AND user_id = ?');
    const info = stmt.run(subjectId, userId);
    
    if (info.changes === 0) {
      return res.status(404).json({ error: 'Subject not found or you do not have permission to delete it' });
    }
    
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete subject' });
  }
});
