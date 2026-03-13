import { Router } from 'express';
import multer from 'multer';
import { db } from '../db.js';
import { authenticate, AuthRequest } from '../middleware/auth.js';
import path from 'path';

export const notesRouter = Router();

notesRouter.use(authenticate);

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});

const upload = multer({ storage });

notesRouter.get('/', (req: AuthRequest, res) => {
  const notes = db.prepare(`
    SELECT n.*, s.name as subject_name, s.code as subject_code, u.name as uploader_name
    FROM notes n
    JOIN subjects s ON n.subject_id = s.id
    JOIN users u ON n.uploaded_by = u.id
    ORDER BY n.created_at DESC
  `).all();
  res.json(notes);
});

notesRouter.post('/', upload.single('file'), (req: AuthRequest, res) => {
  const userId = req.user!.userId;
  const { subject_id, title, summary, key_formulas, exam_topics, predicted_questions } = req.body;
  const file_url = req.file ? `/uploads/${req.file.filename}` : null;

  try {
    const stmt = db.prepare(`
      INSERT INTO notes (subject_id, uploaded_by, title, file_url, summary, key_formulas, exam_topics, predicted_questions)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const info = stmt.run(subject_id, userId, title, file_url, summary, key_formulas, exam_topics, predicted_questions);
    res.json({ success: true, id: info.lastInsertRowid });
  } catch (error) {
    res.status(500).json({ error: 'Failed to upload note' });
  }
});

notesRouter.get('/:id', (req: AuthRequest, res) => {
  const note = db.prepare(`
    SELECT n.*, s.name as subject_name, s.code as subject_code, u.name as uploader_name
    FROM notes n
    JOIN subjects s ON n.subject_id = s.id
    JOIN users u ON n.uploaded_by = u.id
    WHERE n.id = ?
  `).get(req.params.id);
  
  if (!note) return res.status(404).json({ error: 'Note not found' });
  res.json(note);
});
