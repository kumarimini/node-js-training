const express = require('express');
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const { protect, authorize } = require('../middleware/auth');
const {
  getUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
} = require('../controllers/userController');

const router = express.Router();

router.use(protect, authorize('admin'));

router
  .route('/')
  .get(getUsers)
  .post(
    [
      body('name').trim().notEmpty().withMessage('Name is required'),
      body('email').isEmail().withMessage('A valid email is required'),
      body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
      body('role').optional().isIn(['admin', 'user']).withMessage('Role must be admin or user'),
    ],
    validate,
    createUser
  );

router
  .route('/:id')
  .get(getUserById)
  .put(
    [
      body('email').optional().isEmail().withMessage('A valid email is required'),
      body('password').optional().isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
      body('role').optional().isIn(['admin', 'user']).withMessage('Role must be admin or user'),
      body('isActive').optional().isBoolean().withMessage('isActive must be a boolean'),
    ],
    validate,
    updateUser
  )
  .delete(deleteUser);

module.exports = router;
