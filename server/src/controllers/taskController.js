const taskService = require('../services/taskService');

function notFound() {
  const error = new Error('Task not found');
  error.status = 404;
  return error;
}

async function list(req, res) {
  res.status(200).json(await taskService.list(req.user.id, req.query));
}

async function create(req, res) {
  const task = await taskService.create(req.user.id, req.body);
  res.status(201).json({ task });
}

async function seedSamples(req, res) {
  const result = await taskService.seedSamples(req.user.id);
  res.status(200).json(result);
}

async function get(req, res) {
  const task = await taskService.findById(req.user.id, req.params.id);
  if (!task) throw notFound();
  res.status(200).json({ task });
}

async function update(req, res) {
  const task = await taskService.update(req.user.id, req.params.id, req.body);
  if (!task) throw notFound();
  res.status(200).json({ task });
}

async function remove(req, res) {
  const task = await taskService.remove(req.user.id, req.params.id);
  if (!task) throw notFound();
  res.status(200).json({ message: 'Task deleted' });
}

async function summary(req, res) {
  res.status(200).json({ summary: await taskService.summary(req.user.id) });
}

module.exports = { create, get, list, remove, seedSamples, summary, update };
