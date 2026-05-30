const express = require('express');
const router = express.Router();
const {
  applyLeave, getLeaves, getLeaveById, updateLeave, deleteLeave, updateLeaveStatus, getLeaveStats
} = require('../controllers/leaveController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

router.use(protect);
router.get('/stats', getLeaveStats);
router.route('/').get(getLeaves).post(applyLeave);
router.route('/:id').get(getLeaveById).put(updateLeave).delete(deleteLeave);
router.put('/:id/status', adminOnly, updateLeaveStatus);

module.exports = router;
