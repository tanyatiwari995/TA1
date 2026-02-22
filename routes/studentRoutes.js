const express = require('express');
const router = express.Router();
const studentController = require('../controller/studentController');
const authMiddleware = require('../middleware/authMiddleware');
router.use(authMiddleware);
router.get('/', studentController.getAll);
router.get('/:id', studentController.getById);
router.post('/', studentController.create);
router.put('/:id', studentController.update);
router.delete('/:id', studentController.delete);

module.exports = router;