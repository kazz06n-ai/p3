import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import multer from 'multer';
import { initDb } from './src/server/db.js';
import { authRouter } from './src/server/routes/auth.js';
import { attendanceRouter } from './src/server/routes/attendance.js';
import { marksRouter } from './src/server/routes/marks.js';
import { notesRouter } from './src/server/routes/notes.js';
import { conversationsRouter } from './src/server/routes/conversations.js';
import { subjectsRouter } from './src/server/routes/subjects.js';
import { tasksRouter } from './src/server/routes/tasks.js';
import { authenticate } from './src/server/middleware/auth.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Initialize database
  initDb();

  app.use(express.json());

  // Setup uploads directory
  const uploadsDir = path.join(__dirname, 'uploads');
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir);
  }
  const tempDir = path.join(uploadsDir, 'temp');
  if (!fs.existsSync(tempDir)) {
    fs.mkdirSync(tempDir);
  }
  app.use('/uploads', express.static(uploadsDir));

  // API Routes
  app.use('/api/auth', authRouter);
  app.use('/api/attendance', attendanceRouter);
  app.use('/api/marks', marksRouter);
  app.use('/api/notes', notesRouter);
  app.use('/api/conversations', conversationsRouter);
  app.use('/api/subjects', subjectsRouter);
  app.use('/api/tasks', authenticate, tasksRouter);

  // Health check
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok' });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
