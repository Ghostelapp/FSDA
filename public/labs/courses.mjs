import express from 'express';

const fixture = [
  { id: 8, title: 'Forms', category: 'Web' },
  { id: 1, title: 'HTML', category: 'Web' },
  { id: 4, title: 'SQL', category: 'DB' },
  { id: 2, title: 'JS', category: 'Web' },
];

export function createApp({ courses = fixture, databaseReady = () => true, accepting = () => true, writes } = {}) {
  const app = express();
  app.get('/live', (_req, res) => res.sendStatus(200));
  app.get('/ready', (_req, res) => res.sendStatus(accepting() && databaseReady() ? 200 : 503));

  if (writes) {
    app.post('/api/courses', express.json(), async (req, res) => {
      if (await writes.currentRole(req) !== 'admin') return res.sendStatus(403);
      const title = typeof req.body?.title === 'string' ? req.body.title.trim() : '';
      if (!title || title.length > 120) return res.sendStatus(400);
      const { rows } = await writes.db.query(
        'INSERT INTO pg_temp.fsda_lab_courses (title) VALUES ($1) RETURNING id, title',
        [title],
      );
      return res.status(201).json(rows[0]);
    });
  }

  app.get('/api/courses', (req, res) => {
    const { category } = req.query;
    const validInteger = (value) => typeof value === 'string' && /^[1-9]\d*$/.test(value) && Number.isSafeInteger(Number(value));
    const page = req.query.page ?? '1';
    const limit = req.query.limit ?? '10';
    if (!validInteger(page) || !validInteger(limit) || Number(limit) > 50 ||
        (category !== undefined && typeof category !== 'string')) {
      return res.status(400).json({ error: 'Invalid query parameters' });
    }
    const size = Number(limit);
    const start = (Number(page) - 1) * size;
    const filtered = courses.filter(course => !category || course.category === category)
      .sort((a, b) => a.id - b.id);

    return res.json({ data: filtered.slice(start, start + size), total: filtered.length });
  });
  return app;
}
