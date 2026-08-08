import express from 'express';

const notes = new Map();
let nextId = 1;

export function createApp() {
  const app = express();
  app.use(express.json());

  app.get('/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  app.get('/api/notes', (_req, res) => {
    res.json(Array.from(notes.values()));
  });

  app.post('/api/notes', (req, res) => {
    const text = req.body?.text?.trim();
    if (!text) {
      res.status(400).json({ error: 'text is required' });
      return;
    }

    const note = { id: nextId++, text, createdAt: new Date().toISOString() };
    notes.set(note.id, note);
    res.status(201).json(note);
  });

  return app;
}
