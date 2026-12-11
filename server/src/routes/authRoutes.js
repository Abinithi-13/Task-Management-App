const express = require('express');
const authController = require('../controllers/authController');
const authenticate = require('../middleware/authenticate');
const authRateLimit = require('../middleware/authRateLimit');
const requireSameOrigin = require('../middleware/requireSameOrigin');
const { loginRules, registrationRules, validateRequest } = require('../validators/authValidators');

const router = express.Router();
router.post('/register', authRateLimit, requireSameOrigin, registrationRules, validateRequest, authController.register);
router.post('/login', authRateLimit, requireSameOrigin, loginRules, validateRequest, authController.login);
router.post('/logout', requireSameOrigin, authController.logout);
router.get('/me', authenticate, authController.me);

module.exports = router;
