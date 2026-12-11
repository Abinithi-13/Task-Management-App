const { body, param, query, validationResult } = require('express-validator');

const STATUSES = ['Pending', 'In Progress', 'Completed'];
const PRIORITIES = ['Low', 'Medium', 'High'];
const WRITABLE_FIELDS = ['title', 'description', 'priority', 'status', 'dueDate'];
const LIST_QUERY_FIELDS = ['q', 'status', 'priority', 'sortBy', 'order', 'page', 'limit'];

function rejectUnknownFields(allowed, { requireOne = false } = {}) {
  return body().custom((value, { req }) => {
    if (!value || typeof value !== 'object' || Array.isArray(value)) {
      throw new Error('Request body must be an object');
    }
    const keys = Object.keys(value);
    if (keys.some((key) => !allowed.includes(key))) {
      throw new Error('Request contains unsupported fields');
    }
    if (requireOne && keys.length === 0) {
      throw new Error('At least one task field must be provided');
    }
    return true;
  });
}

function dateValue(value) {
  if (value === null) return true;
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

const createTaskRules = [
  rejectUnknownFields(WRITABLE_FIELDS),
  body('title').isString().withMessage('Title is required').bail().trim()
    .isLength({ min: 1, max: 120 }).withMessage('Title must be 1 to 120 characters'),
  body('description').optional().isString().withMessage('Description must be text')
    .bail().isLength({ max: 2000 }).withMessage('Description must be at most 2000 characters'),
  body('priority').optional().isIn(PRIORITIES).withMessage('Priority is invalid'),
  body('status').optional().isIn(STATUSES).withMessage('Status is invalid'),
  body('dueDate').optional({ nullable: true }).custom(dateValue)
    .withMessage('Due date must be a valid YYYY-MM-DD date or null'),
];

const updateTaskRules = [
  rejectUnknownFields(WRITABLE_FIELDS, { requireOne: true }),
  body('title').optional().isString().withMessage('Title must be text').bail().trim()
    .isLength({ min: 1, max: 120 }).withMessage('Title must be 1 to 120 characters'),
  body('description').optional().isString().withMessage('Description must be text')
    .bail().isLength({ max: 2000 }).withMessage('Description must be at most 2000 characters'),
  body('priority').optional().isIn(PRIORITIES).withMessage('Priority is invalid'),
  body('status').optional().isIn(STATUSES).withMessage('Status is invalid'),
  body('dueDate').optional({ nullable: true }).custom(dateValue)
    .withMessage('Due date must be a valid YYYY-MM-DD date or null'),
];

const idRules = [
  param('id').isMongoId().withMessage('Task id is invalid'),
];

const listTaskRules = [
  query('q').optional().isString().isLength({ max: 100 }).withMessage('Search query must be at most 100 characters'),
  query('status').optional().isIn(STATUSES).withMessage('Status is invalid'),
  query('priority').optional().isIn(PRIORITIES).withMessage('Priority is invalid'),
  query('sortBy').optional().isIn(['createdAt', 'dueDate', 'title', 'priority', 'status'])
    .withMessage('Sort field is invalid'),
  query('order').optional().isIn(['asc', 'desc']).withMessage('Sort direction is invalid'),
  query('page').optional().isInt({ min: 1, max: 100000 }).withMessage('Page must be a positive integer')
    .toInt(),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100')
    .toInt(),
];

function validateListQueryShape(req, _res, next) {
  const unsupported = Object.keys(req.query).filter((key) => !LIST_QUERY_FIELDS.includes(key));
  if (unsupported.length > 0) {
    const error = new Error('Request contains unsupported query parameters');
    error.status = 422;
    error.details = unsupported.map((field) => ({ field, message: 'Query parameter is not supported' }));
    return next(error);
  }
  return next();
}

function validateRequest(req, _res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const error = new Error('Request validation failed');
    error.status = 422;
    error.details = errors.array().map(({ path, msg }) => ({ field: path || 'body', message: msg }));
    return next(error);
  }
  return next();
}

module.exports = {
  createTaskRules,
  idRules,
  listTaskRules,
  updateTaskRules,
  validateListQueryShape,
  validateRequest,
};
