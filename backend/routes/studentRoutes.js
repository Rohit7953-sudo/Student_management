const express = require('express');
const {
  createStudent,
  getAllStudents,
  getStudentById,
  updateStudent,
  deleteStudent,
} = require('../controllers/studentController');
const protect = require('../middleware/authMiddleware');
const authorizeRoles = require('../middleware/roleMiddleware');

const router = express.Router();

router.use(protect);

router
  .route('/')
  .post(authorizeRoles('admin'), createStudent)
  .get(authorizeRoles('admin', 'student'), getAllStudents);

router
  .route('/:id')
  .get(authorizeRoles('admin', 'student'), getStudentById)
  .put(authorizeRoles('admin'), updateStudent)
  .delete(authorizeRoles('admin'), deleteStudent);

module.exports = router;
