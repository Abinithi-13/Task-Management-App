const { body, validationResult } = require('express-validator');

const registrationRules = [
  body('name').isString().withMessage('Name is required').bail().trim().notEmpty()
    .withMessage('Name is required').isLength({ max: 80 }).withMessage('Name is too long'),
  body('email').isString().withMessage('Email is required').bail().trim().isEmail()
    .withMessage('A valid email is required').normalizeEmail(),
  body('password').isString().withMessage('Password is required').bail()
    .isLength({ min: 8 }).withMessage('Password must be at least 8 characters')
    .custom((password) => Buffer.byteLength(password, 'utf8') <= 72)
    .withMessage('Password must be no more than 72 bytes'),
];

const loginRules = [
  body('email').isString().withMessage('Email is required').bail().trim().isEmail()
    .withMessage('A valid email is required').normalizeEmail(),
  body('password').isString().withMessage('Password is required').bail().notEmpty()
    .withMessage('Password is required')
    .custom((password) => Buffer.byteLength(password, 'utf8') <= 72)
    .withMessage('Password must be no more than 72 bytes'),
];

function validateRequest(req, _res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const error = new Error('Request validation failed');
    error.status = 422;
    error.details = errors.array().map(({ path, msg }) => ({ field: path, message: msg }));
    return next(error);
  }
  return next();
}

module.exports = { loginRules, registrationRules, validateRequest };
