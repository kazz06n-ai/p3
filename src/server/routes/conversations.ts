import express from 'express';
import { db } from '../db.js';
import { authenticate, AuthRequest } from '../middleware/auth.js';

export const conversationsRouter = express.Router();

conversationsRouter.get('/', authenticate, (req: AuthRequest, res) => {
  try {
    const userId = req.user?.userId;
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    const conversations = db.prepare(`
      SELECT * FROM conversations 
      WHERE user_id = ? 
      ORDER BY created_at ASC
    `).all(userId);
    
    res.json(conversations);
  } catch (error) {
    console.error('Error fetching conversations:', error);
    res.status(500).json({ error: 'Failed to fetch conversations' });
  }
});

conversationsRouter.post('/', authenticate, (req: AuthRequest, res) => {
  try {
    const userId = req.user?.userId;
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    const { message, response } = req.body;

    if (!message || !response) {
      return res.status(400).json({ error: 'Message and response are required' });
    }

    const insert = db.prepare(`
      INSERT INTO conversations (user_id, message, response)
      VALUES (?, ?, ?)
    `);
    
    const result = insert.run(userId, message, response);
    
    res.status(201).json({ id: result.lastInsertRowid });
  } catch (error) {
    console.error('Error saving conversation:', error);
    res.status(500).json({ error: 'Failed to save conversation' });
  }
});

conversationsRouter.delete('/', authenticate, (req: AuthRequest, res) => {
  try {
    const userId = req.user?.userId;
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });
    
    db.prepare(`
      DELETE FROM conversations 
      WHERE user_id = ?
    `).run(userId);
    
    res.status(200).json({ message: 'Conversation history cleared' });
  } catch (error) {
    console.error('Error clearing conversations:', error);
    res.status(500).json({ error: 'Failed to clear conversations' });
  }
});
