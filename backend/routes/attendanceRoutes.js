const express = require('express');
const router = express.Router();
const {
  checkIn, checkOut, getAttendance, getTodayAttendance, getAttendanceStats, getAdminStats
} = require('../controllers/attendanceController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

router.use(protect);
router.post('/checkin', checkIn);
router.put('/checkout', checkOut);
router.get('/today', getTodayAttendance);
router.get('/stats', getAttendanceStats);
router.get('/admin-stats', adminOnly, getAdminStats);
router.get('/', getAttendance);

module.exports = router;
