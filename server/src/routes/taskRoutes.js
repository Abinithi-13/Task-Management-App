const express = require('express');
const authenticate = require('../middleware/authenticate');
const taskController = require('../controllers/taskController');
const {
  createTaskRules,
  idRules,
  listTaskRules,
  updateTaskRules,
  validateListQueryShape,
  validateRequest,
} = require('../validators/taskValidators');

const router = express.Router();
router.post('/seed-samples', (req, res, next) => {
  if (process.env.NODE_ENV === 'production') {
    return res.status(404).json({ error: 'Not found' });
  }
  return next();
}, authenticate, taskController.seedSamples);
router.use(authenticate);
router.get('/', validateListQueryShape, listTaskRules, validateRequest, taskController.list);
router.post('/', createTaskRules, validateRequest, taskController.create);
router.get('/:id', idRules, validateRequest, taskController.get);
router.patch('/:id', idRules, updateTaskRules, validateRequest, taskController.update);
router.delete('/:id', idRules, validateRequest, taskController.remove);

module.exports = router;
