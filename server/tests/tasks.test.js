const assert = require('node:assert/strict');
const http = require('node:http');
const test = require('node:test');
const jwt = require('jsonwebtoken');

const app = require('../src/app');
const Task = require('../src/models/Task');
const User = require('../src/models/User');
const taskService = require('../src/services/taskService');

const USER_ID = '507f1f77bcf86cd799439011';
const TASK_ID = '507f1f77bcf86cd799439012';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'task-module-test-secret-0123456789';

async function withServer(run) {
  const server = app.listen(0);
  try {
    await new Promise((resolve) => server.once('listening', resolve));
    await run(server.address().port);
  } finally {
    await new Promise((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
  }
}

function request(port, path, { method = 'GET', body } = {}) {
  const token = jwt.sign(
    { sub: USER_ID },
    process.env.JWT_SECRET,
    {
      algorithm: 'HS256',
      issuer: 'task-management-api',
      audience: 'task-management-app',
      expiresIn: 900,
    },
  );
  const data = body === undefined ? undefined : JSON.stringify(body);

  return new Promise((resolve, reject) => {
    const req = http.request({
      host: '127.0.0.1',
      port,
      path,
      method,
      headers: {
        cookie: `accessToken=${token}`,
        ...(data ? { 'content-type': 'application/json', 'content-length': Buffer.byteLength(data) } : {}),
      },
    }, (res) => {
      let response = '';
      res.setEncoding('utf8');
      res.on('data', (chunk) => { response += chunk; });
      res.on('end', () => resolve({
        statusCode: res.statusCode,
        body: response ? JSON.parse(response) : null,
      }));
    });
    req.on('error', reject);
    if (data) req.write(data);
    req.end();
  });
}

function mockUserLookup() {
  const original = User.findById;
  User.findById = async () => ({ _id: USER_ID, name: 'Test', email: 'test@example.com' });
  return () => { User.findById = original; };
}

test('Task schema defines required owner, defaults, enums, timestamps and owner indexes', () => {
  assert.equal(Task.schema.path('userId').isRequired, true);
  assert.equal(Task.schema.path('title').isRequired, true);
  assert.equal(Task.schema.path('priority').defaultValue, 'Medium');
  assert.equal(Task.schema.path('status').defaultValue, 'Pending');
  assert.equal(Task.schema.path('description').defaultValue, '');
  assert.equal(Task.schema.options.timestamps, true);
  assert.ok(Task.schema.indexes().some(([index]) => index.userId === 1 && index.createdAt === -1));
});

test('task create/list/get/update/delete endpoints enforce owner identity', async () => {
  const restoreUser = mockUserLookup();
  const originals = {
    create: Task.create,
    find: Task.find,
    countDocuments: Task.countDocuments,
    findOne: Task.findOne,
    findOneAndUpdate: Task.findOneAndUpdate,
    findOneAndDelete: Task.findOneAndDelete,
  };
  let observedFilter;

  const sample = {
    _id: TASK_ID,
    userId: USER_ID,
    title: 'Review design',
    description: '',
    priority: 'Medium',
    status: 'Pending',
    dueDate: null,
    toJSON() {
      return {
        id: TASK_ID,
        userId: USER_ID,
        title: this.title,
        priority: this.priority,
        status: this.status,
        dueDate: this.dueDate,
      };
    },
  };

  Task.create = async (input) => {
    assert.equal(String(input.userId), USER_ID);
    assert.equal(input.title, 'Review design');
    return sample;
  };
  Task.find = (filter) => {
    observedFilter = filter;
    return {
      sort() { return this; },
      skip() { return this; },
      limit: async () => [sample],
    };
  };
  Task.countDocuments = async (filter) => {
    assert.deepEqual(filter, observedFilter);
    return 1;
  };
  Task.findOne = async (filter) => {
    observedFilter = filter;
    return sample;
  };
  Task.findOneAndUpdate = async (filter, update, options) => {
    observedFilter = filter;
    assert.deepEqual(update, { $set: { status: 'Completed' } });
    assert.equal(options.runValidators, true);
    return sample;
  };
  Task.findOneAndDelete = async (filter) => {
    observedFilter = filter;
    return sample;
  };

  try {
    await withServer(async (port) => {
      const created = await request(port, '/api/v1/tasks', {
        method: 'POST',
        body: { title: 'Review design' },
      });
      assert.equal(created.statusCode, 201);

      const listed = await request(port, '/api/v1/tasks?q=Review&status=Pending&sortBy=title&order=asc');
      assert.equal(listed.statusCode, 200);
      assert.equal(listed.body.tasks.length, 1);
      assert.equal(listed.body.pagination.total, 1);
      assert.equal(String(observedFilter.userId), USER_ID);
      assert.equal(observedFilter.status, 'Pending');
      assert.ok(observedFilter.$or);

      const fetched = await request(port, `/api/v1/tasks/${TASK_ID}`);
      assert.equal(fetched.statusCode, 200);
      assert.equal(String(observedFilter.userId), USER_ID);
      assert.equal(observedFilter._id, TASK_ID);

      const updated = await request(port, `/api/v1/tasks/${TASK_ID}`, {
        method: 'PATCH',
        body: { status: 'Completed' },
      });
      assert.equal(updated.statusCode, 200);
      assert.equal(String(observedFilter.userId), USER_ID);
      assert.equal(observedFilter._id, TASK_ID);

      const deleted = await request(port, `/api/v1/tasks/${TASK_ID}`, { method: 'DELETE' });
      assert.equal(deleted.statusCode, 200);
      assert.equal(String(observedFilter.userId), USER_ID);
      assert.equal(observedFilter._id, TASK_ID);
    });
  } finally {
    restoreUser();
    Object.assign(Task, originals);
  }
});

test('sample task seeding is owner-scoped, uses supported fields, and is repeatable', async () => {
  const originalFind = Task.find;
  const originalInsertMany = Task.insertMany;
  let observedFilter;
  let existingTitles = [];
  const insertedBatches = [];

  Task.find = (filter) => {
    observedFilter = filter;
    return {
      select() { return this; },
      lean: async () => existingTitles.map((title) => ({ title })),
    };
  };
  Task.insertMany = async (tasks) => {
    insertedBatches.push(tasks);
    existingTitles = existingTitles.concat(tasks.map(({ title }) => title));
    return tasks;
  };

  try {
    const firstRun = await taskService.seedSamples(USER_ID);
    assert.deepEqual(firstRun, { inserted: 15, skipped: 0 });
    assert.equal(String(observedFilter.userId), USER_ID);
    assert.equal(observedFilter.title.$in.length, 15);
    assert.equal(insertedBatches.length, 1);
    assert.equal(insertedBatches[0].length, 15);

    const allowedStatuses = new Set(['Pending', 'In Progress', 'Completed']);
    const allowedPriorities = new Set(['Low', 'Medium', 'High']);
    const taskTitles = new Set();
    for (const task of insertedBatches[0]) {
      assert.deepEqual(Object.keys(task).sort(), [
        'description', 'dueDate', 'priority', 'status', 'title', 'userId',
      ]);
      assert.equal(String(task.userId), USER_ID);
      assert.ok(allowedStatuses.has(task.status));
      assert.ok(allowedPriorities.has(task.priority));
      assert.ok(task.dueDate === null || task.dueDate instanceof Date);
      taskTitles.add(task.title);
    }
    assert.equal(taskTitles.size, 15);
    assert.equal(insertedBatches[0].filter(({ dueDate }) => dueDate !== null).length, 14);

    const secondRun = await taskService.seedSamples(USER_ID);
    assert.deepEqual(secondRun, { inserted: 0, skipped: 15 });
    assert.equal(insertedBatches.length, 1);
  } finally {
    Task.find = originalFind;
    Task.insertMany = originalInsertMany;
  }
});

test('sample seeding endpoint requires authentication and is disabled in production', async () => {
  const restoreUser = mockUserLookup();
  const originalSeedSamples = taskService.seedSamples;
  const originalNodeEnv = process.env.NODE_ENV;
  let seededUserId;
  taskService.seedSamples = async (userId) => {
    seededUserId = userId;
    return { inserted: 15, skipped: 0 };
  };

  try {
    await withServer(async (port) => {
      const seeded = await request(port, '/api/v1/tasks/seed-samples', { method: 'POST' });
      assert.equal(seeded.statusCode, 200);
      assert.deepEqual(seeded.body, { inserted: 15, skipped: 0 });
      assert.equal(seededUserId, USER_ID);

      process.env.NODE_ENV = 'production';
      const disabled = await request(port, '/api/v1/tasks/seed-samples', { method: 'POST' });
      assert.equal(disabled.statusCode, 404);
      assert.deepEqual(disabled.body, { error: 'Not found' });
    });
  } finally {
    restoreUser();
    taskService.seedSamples = originalSeedSamples;
    if (originalNodeEnv === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = originalNodeEnv;
  }
});

test('task writes reject invalid values, unknown fields and client-supplied ownership', async () => {
  const restoreUser = mockUserLookup();
  try {
    await withServer(async (port) => {
      const invalidTitle = await request(port, '/api/v1/tasks', {
        method: 'POST',
        body: { title: '   ' },
      });
      assert.equal(invalidTitle.statusCode, 422);

      const invalidPriority = await request(port, '/api/v1/tasks', {
        method: 'POST',
        body: { title: 'Valid title', priority: 'Urgent' },
      });
      assert.equal(invalidPriority.statusCode, 422);

      const forgedOwner = await request(port, '/api/v1/tasks', {
        method: 'POST',
        body: { title: 'Valid title', userId: '507f1f77bcf86cd799439099' },
      });
      assert.equal(forgedOwner.statusCode, 422);

      const invalidDate = await request(port, '/api/v1/tasks', {
        method: 'POST',
        body: { title: 'Valid title', dueDate: '2025-02-31' },
      });
      assert.equal(invalidDate.statusCode, 422);
    });
  } finally {
    restoreUser();
  }
});

test('other users and invalid task ids are indistinguishable from missing tasks', async () => {
  const restoreUser = mockUserLookup();
  const originalFindOne = Task.findOne;
  Task.findOne = async () => null;
  try {
    await withServer(async (port) => {
      const otherUserTask = await request(port, `/api/v1/tasks/${TASK_ID}`);
      assert.equal(otherUserTask.statusCode, 404);
      assert.deepEqual(otherUserTask.body, { error: 'Task not found' });

      const invalidId = await request(port, '/api/v1/tasks/not-an-id');
      assert.equal(invalidId.statusCode, 422);
    });
  } finally {
    restoreUser();
    Task.findOne = originalFindOne;
  }
});

test('task listing validates filters, sort fields and bounded pagination', async () => {
  const restoreUser = mockUserLookup();
  try {
    await withServer(async (port) => {
      const badSort = await request(port, '/api/v1/tasks?sortBy=passwordHash');
      assert.equal(badSort.statusCode, 422);

      const oversizedLimit = await request(port, '/api/v1/tasks?limit=101');
      assert.equal(oversizedLimit.statusCode, 422);

      const badStatus = await request(port, '/api/v1/tasks?status=Done');
      assert.equal(badStatus.statusCode, 422);

      const unknownFilter = await request(port, '/api/v1/tasks?userId=507f1f77bcf86cd799439099');
      assert.equal(unknownFilter.statusCode, 422);
    });
  } finally {
    restoreUser();
  }
});

test('dashboard summary aggregates only the authenticated user and fills zero counts', async () => {
  const restoreUser = mockUserLookup();
  const originalAggregate = Task.aggregate;
  let aggregatePipeline;
  Task.aggregate = async (pipeline) => {
    aggregatePipeline = pipeline;
    return [{ _id: 'Pending', count: 2 }, { _id: 'Completed', count: 1 }];
  };
  try {
    await withServer(async (port) => {
      const response = await request(port, '/api/v1/dashboard/summary');
      assert.equal(response.statusCode, 200);
      assert.deepEqual(response.body.summary, {
        total: 3,
        pending: 2,
        inProgress: 0,
        completed: 1,
      });
      assert.equal(String(aggregatePipeline[0].$match.userId), USER_ID);
    });
  } finally {
    restoreUser();
    Task.aggregate = originalAggregate;
  }
});

test('task search escapes regex metacharacters and never drops the owner filter', async () => {
  const originalFind = Task.find;
  const originalCount = Task.countDocuments;
  let filter;
  Task.find = (query) => {
    filter = query;
    return { sort() { return this; }, skip() { return this; }, limit: async () => [] };
  };
  Task.countDocuments = async () => 0;
  try {
    const result = await taskService.list(USER_ID, { q: 'a.*' });
    assert.equal(result.pagination.total, 0);
    assert.equal(String(filter.userId), USER_ID);
    assert.equal(filter.$or[0].title.source, 'a\\.\\*');
  } finally {
    Task.find = originalFind;
    Task.countDocuments = originalCount;
  }
});
