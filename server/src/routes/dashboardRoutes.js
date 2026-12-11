const express = require('express');
const authenticate = require('../middleware/authenticate');
const taskController = require('../controllers/taskController');

const router = express.Router();
router.get('/summary', authenticate, taskController.summary);

module.exports = router;
