const express = require('express');
const router = express.Router();
const {
  getEmployees, getEmployeeById, updateEmployee, deleteEmployee, getDepartments
} = require('../controllers/employeeController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

router.use(protect);
router.get('/departments', getDepartments);
router.route('/').get(adminOnly, getEmployees);
router.route('/:id').get(getEmployeeById).put(adminOnly, updateEmployee).delete(adminOnly, deleteEmployee);

module.exports = router;
