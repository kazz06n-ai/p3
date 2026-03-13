import { Router, Request, Response } from 'express';
import { db } from '../db.js';

export const tasksRouter = Router();

// Extend Request to include user
interface AuthRequest extends Request {
  user?: { id: number; email: string; role: string };
}

// Get all tasks for the logged-in user
tasksRouter.get('/', (req: AuthRequest, res: Response) => {
  const userId = req.user!.id;
  try {
    const tasks = db.prepare('SELECT * FROM tasks WHERE user_id = ? ORDER BY due_date ASC').all(userId);
    res.json(tasks);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch tasks' });
  }
});

// Create a new task
tasksRouter.post('/', (req: AuthRequest, res: Response) => {
  const userId = req.user!.id;
  const { title, description, due_date } = req.body;

  if (!title || !due_date) {
    return res.status(400).json({ error: 'Title and due date are required' });
  }

  try {
    const insert = db.prepare('INSERT INTO tasks (user_id, title, description, due_date) VALUES (?, ?, ?, ?)');
    const result = insert.run(userId, title, description || null, due_date);
    res.status(201).json({ id: result.lastInsertRowid, title, description, due_date, is_completed: 0 });
  } catch (error) {
    res.status(500).json({ error: 'Failed to create task' });
  }
});

// Update a task (e.g., mark as completed)
tasksRouter.patch('/:id', (req: AuthRequest, res: Response) => {
  const userId = req.user!.id;
  const taskId = req.params.id;
  const { is_completed } = req.body;

  try {
    const update = db.prepare('UPDATE tasks SET is_completed = ? WHERE id = ? AND user_id = ?');
    const result = update.run(is_completed ? 1 : 0, taskId, userId);
    
    if (result.changes === 0) {
      return res.status(404).json({ error: 'Task not found or unauthorized' });
    }
    
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update task' });
  }
});

// Delete a task
tasksRouter.delete('/:id', (req: AuthRequest, res: Response) => {
  const userId = req.user!.id;
  const taskId = req.params.id;

  try {
    const del = db.prepare('DELETE FROM tasks WHERE id = ? AND user_id = ?');
    const result = del.run(taskId, userId);
    
    if (result.changes === 0) {
      return res.status(404).json({ error: 'Task not found or unauthorized' });
    }
    
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete task' });
  }
});
