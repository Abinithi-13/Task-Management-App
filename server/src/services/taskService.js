const mongoose = require('mongoose');
const Task = require('../models/Task');

const STATUSES = ['Pending', 'In Progress', 'Completed'];
const SAMPLE_TASKS = [
  {
    title: 'Complete MERN assessment',
    description: 'Finish the TaskFlow assessment and review the implementation against the requirements.',
    priority: 'High',
    status: 'In Progress',
    dueDateOffsetDays: 2,
  },
  {
    title: 'Practice Java DSA',
    description: 'Work through a focused set of Java data structures and algorithms exercises.',
    priority: 'Medium',
    status: 'Pending',
    dueDateOffsetDays: 1,
  },
  {
    title: 'Update LinkedIn profile',
    description: 'Refresh the profile summary and add recent project experience.',
    priority: 'Low',
    status: 'Pending',
    dueDateOffsetDays: 5,
  },
  {
    title: 'Prepare GATE DBMS notes',
    description: 'Summarize normalization, transactions, indexing, and query processing.',
    priority: 'High',
    status: 'In Progress',
    dueDateOffsetDays: 7,
  },
  {
    title: 'Build portfolio website',
    description: 'Create a responsive portfolio page featuring selected projects.',
    priority: 'High',
    status: 'Pending',
    dueDateOffsetDays: 14,
  },
  {
    title: 'Complete React components',
    description: 'Finish and review reusable components for the current interface.',
    priority: 'Medium',
    status: 'Completed',
    dueDateOffsetDays: -1,
  },
  {
    title: 'Revise operating systems',
    description: 'Review process scheduling, memory management, and synchronization.',
    priority: 'Medium',
    status: 'Pending',
    dueDateOffsetDays: 3,
  },
  {
    title: 'Solve LeetCode problems',
    description: 'Complete a practice set and note the approaches that need revision.',
    priority: 'High',
    status: 'In Progress',
    dueDateOffsetDays: 4,
  },
  {
    title: 'Write project documentation',
    description: 'Document setup steps, API behavior, and the main application flows.',
    priority: 'Low',
    status: 'Pending',
    dueDateOffsetDays: 10,
  },
  {
    title: 'Test authentication API',
    description: 'Check registration, login, protected routes, and session expiry.',
    priority: 'High',
    status: 'Completed',
    dueDateOffsetDays: -2,
  },
  {
    title: 'Learn MongoDB aggregation',
    description: 'Practice match, group, lookup, and sort stages with sample collections.',
    priority: 'Medium',
    status: 'Pending',
    dueDateOffsetDays: 8,
  },
  {
    title: 'Create resume',
    description: 'Prepare a concise resume highlighting education, skills, and projects.',
    priority: 'High',
    status: 'Completed',
    dueDateOffsetDays: -5,
  },
  {
    title: 'Practice JavaScript',
    description: 'Review closures, promises, array methods, and async patterns.',
    priority: 'Medium',
    status: 'In Progress',
    dueDateOffsetDays: 2,
  },
  {
    title: 'Deploy TaskFlow application',
    description: 'Prepare production configuration and deploy the application for review.',
    priority: 'High',
    status: 'Pending',
    dueDateOffsetDays: 21,
  },
  {
    title: 'Review project UI',
    description: 'Check responsive layouts, accessibility, and visual consistency.',
    priority: 'Low',
    status: 'Completed',
    dueDateOffsetDays: null,
  },
];

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function normalizeDueDate(value) {
  if (value === null || value === undefined) return value;
  return new Date(`${value}T00:00:00.000Z`);
}

function create(userId, input) {
  const task = {
    ...input,
    userId,
    ...(input.dueDate !== undefined ? { dueDate: normalizeDueDate(input.dueDate) } : {}),
  };
  return Task.create(task);
}

async function seedSamples(userId) {
  const titles = SAMPLE_TASKS.map(({ title }) => title);
  const existingTasks = await Task.find({
    userId,
    title: { $in: titles },
  }).select('title').lean();
  const existingTitles = new Set(existingTasks.map(({ title }) => title));
  const tasksToInsert = SAMPLE_TASKS
    .filter(({ title }) => !existingTitles.has(title))
    .map(({ dueDateOffsetDays, ...task }) => {
      const dueDate = dueDateOffsetDays === null
        ? null
        : new Date(new Date().setUTCHours(0, 0, 0, 0));
      if (dueDate && dueDateOffsetDays !== null) {
        dueDate.setUTCDate(dueDate.getUTCDate() + dueDateOffsetDays);
      }
      return { ...task, userId, dueDate };
    });
  const insertedTasks = tasksToInsert.length > 0
    ? await Task.insertMany(tasksToInsert)
    : [];

  return {
    inserted: insertedTasks.length,
    skipped: SAMPLE_TASKS.length - insertedTasks.length,
  };
}

async function list(userId, options) {
  const {
    q,
    status,
    priority,
    sortBy = 'createdAt',
    order = 'desc',
    page = 1,
    limit = 20,
  } = options;
  const filter = { userId };
  if (status) filter.status = status;
  if (priority) filter.priority = priority;
  if (q) {
    const search = new RegExp(escapeRegex(q.trim()), 'i');
    filter.$or = [{ title: search }, { description: search }];
  }

  const direction = order === 'asc' ? 1 : -1;
  const sort = { [sortBy]: direction };
  if (sortBy !== '_id') sort._id = direction;
  const [tasks, total] = await Promise.all([
    Task.find(filter).sort(sort).skip((page - 1) * limit).limit(limit),
    Task.countDocuments(filter),
  ]);
  return {
    tasks,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
}

function findById(userId, id) {
  return Task.findOne({ _id: id, userId });
}

async function update(userId, id, input) {
  const updateFields = { ...input };
  if (Object.hasOwn(updateFields, 'dueDate')) {
    updateFields.dueDate = normalizeDueDate(updateFields.dueDate);
  }
  return Task.findOneAndUpdate(
    { _id: id, userId },
    { $set: updateFields },
    { new: true, runValidators: true },
  );
}

function remove(userId, id) {
  return Task.findOneAndDelete({ _id: id, userId });
}

async function summary(userId) {
  const rows = await Task.aggregate([
    { $match: { userId: new mongoose.Types.ObjectId(userId) } },
    { $group: { _id: '$status', count: { $sum: 1 } } },
  ]);
  const counts = Object.fromEntries(STATUSES.map((value) => [value, 0]));
  for (const row of rows) {
    if (Object.hasOwn(counts, row._id)) counts[row._id] = row.count;
  }
  return {
    total: Object.values(counts).reduce((sum, count) => sum + count, 0),
    pending: counts.Pending,
    inProgress: counts['In Progress'],
    completed: counts.Completed,
  };
}

module.exports = { create, findById, list, remove, seedSamples, summary, update };
