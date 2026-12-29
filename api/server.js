const express = require('express');
const { MongoClient, ObjectId } = require('mongodb');
const validate = require('./validate');
const app = express();
app.use(express.json({ limit: '10kb' }));
const client = new MongoClient(process.env.MONGO_URL || 'mongodb://localhost:27017');
const jobs = client.db('queue').collection('jobs');
app.post('/api/jobs', async (req, res) => {
  if (!validate(req.body)) return res.status(400).json({ error: 'bad job' });
  const { type, text } = req.body;
  const now = new Date();
  await jobs.insertOne({ type, text, status: 'queued', result: '', worker: '', created: now, updated: now });
  res.status(201).json({ ok: true });
});
app.get('/api/jobs', async (req, res) => {
  res.json(await jobs.find().sort({ created: -1 }).limit(50).toArray());
});
app.get('/api/stats', async (req, res) => {
  const counts = { queued: 0, running: 0, done: 0, failed: 0 };
  const groups = await jobs.aggregate([{ $group: { _id: '$status', n: { $sum: 1 } } }]).toArray();
  for (const group of groups) counts[group._id] = group.n;
  res.json(counts);
});
app.post('/api/jobs/:id/retry', async (req, res) => {
  if (!ObjectId.isValid(req.params.id)) return res.status(400).json({ error: 'bad id' });
  const found = await jobs.updateOne(
    { _id: new ObjectId(req.params.id), status: 'failed' },
    { $set: { status: 'queued', result: '', updated: new Date() } },
  );
  res.status(found.matchedCount ? 200 : 404).json({ ok: found.matchedCount === 1 });
});
app.listen(3000, () => console.log('API on port 3000'));
