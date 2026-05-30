const Leave = require('../models/Leave');

const calcDays = (start, end) => {
  const diff = new Date(end) - new Date(start);
  return Math.ceil(diff / (1000 * 60 * 60 * 24)) + 1;
};

// @desc  Apply for leave
// @route POST /api/leave
const applyLeave = async (req, res) => {
  try {
    const { leaveType, startDate, endDate, reason } = req.body;
    if (!leaveType || !startDate || !endDate || !reason) {
      return res.status(400).json({ success: false, message: 'All fields are required' });
    }
    if (new Date(startDate) > new Date(endDate)) {
      return res.status(400).json({ success: false, message: 'Start date cannot exceed end date' });
    }
    if (reason.length < 10) {
      return res.status(400).json({ success: false, message: 'Reason must be at least 10 characters' });
    }
    // Check for overlapping leaves
    const overlap = await Leave.findOne({
      employee: req.user._id,
      status: { $ne: 'Rejected' },
      $or: [
        { startDate: { $lte: new Date(endDate) }, endDate: { $gte: new Date(startDate) } },
      ],
    });
    if (overlap) {
      return res.status(400).json({ success: false, message: 'You already have a leave request overlapping these dates' });
    }
    const totalDays = calcDays(startDate, endDate);
    const leave = await Leave.create({
      employee: req.user._id,
      leaveType,
      startDate,
      endDate,
      totalDays,
      reason,
    });
    const populated = await leave.populate('employee', 'name email department avatar');
    res.status(201).json({ success: true, message: 'Leave applied successfully', data: populated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc  Get leaves (employee: own | admin: all)
// @route GET /api/leave
const getLeaves = async (req, res) => {
  try {
    const { status, leaveType, employeeId, page = 1, limit = 10 } = req.query;
    let query = {};
    if (req.user.role === 'employee') query.employee = req.user._id;
    else if (employeeId) query.employee = employeeId;
    if (status) query.status = status;
    if (leaveType) query.leaveType = leaveType;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await Leave.countDocuments(query);
    const leaves = await Leave.find(query)
      .populate('employee', 'name email department avatar')
      .populate('reviewedBy', 'name')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    res.json({ success: true, total, page: parseInt(page), pages: Math.ceil(total / parseInt(limit)), data: leaves });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc  Get single leave
// @route GET /api/leave/:id
const getLeaveById = async (req, res) => {
  try {
    const leave = await Leave.findById(req.params.id)
      .populate('employee', 'name email department avatar')
      .populate('reviewedBy', 'name');
    if (!leave) return res.status(404).json({ success: false, message: 'Leave not found' });
    if (req.user.role === 'employee' && leave.employee._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }
    res.json({ success: true, data: leave });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc  Update leave (only if pending)
// @route PUT /api/leave/:id
const updateLeave = async (req, res) => {
  try {
    const leave = await Leave.findById(req.params.id);
    if (!leave) return res.status(404).json({ success: false, message: 'Leave not found' });
    if (leave.employee.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }
    if (leave.status !== 'Pending') {
      return res.status(400).json({ success: false, message: 'Cannot edit a processed leave request' });
    }
    const { leaveType, startDate, endDate, reason } = req.body;
    if (new Date(startDate) > new Date(endDate)) {
      return res.status(400).json({ success: false, message: 'Start date cannot exceed end date' });
    }
    leave.leaveType = leaveType || leave.leaveType;
    leave.startDate = startDate || leave.startDate;
    leave.endDate = endDate || leave.endDate;
    leave.reason = reason || leave.reason;
    leave.totalDays = calcDays(leave.startDate, leave.endDate);
    await leave.save();
    res.json({ success: true, message: 'Leave updated', data: leave });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc  Delete leave (only if pending)
// @route DELETE /api/leave/:id
const deleteLeave = async (req, res) => {
  try {
    const leave = await Leave.findById(req.params.id);
    if (!leave) return res.status(404).json({ success: false, message: 'Leave not found' });
    if (leave.employee.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }
    if (leave.status !== 'Pending') {
      return res.status(400).json({ success: false, message: 'Cannot delete a processed leave request' });
    }
    await leave.deleteOne();
    res.json({ success: true, message: 'Leave deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc  Admin: approve or reject leave
// @route PUT /api/leave/:id/status
const updateLeaveStatus = async (req, res) => {
  try {
    const { status, adminNote } = req.body;
    if (!['Approved', 'Rejected'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Status must be Approved or Rejected' });
    }
    const leave = await Leave.findById(req.params.id);
    if (!leave) return res.status(404).json({ success: false, message: 'Leave not found' });
    leave.status = status;
    leave.adminNote = adminNote || '';
    leave.reviewedBy = req.user._id;
    leave.reviewedAt = new Date();
    await leave.save();
    res.json({ success: true, message: `Leave ${status}`, data: leave });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc  Leave statistics
// @route GET /api/leave/stats
const getLeaveStats = async (req, res) => {
  try {
    const empId = req.user.role === 'employee' ? req.user._id : null;
    const query = empId ? { employee: empId } : {};
    const all = await Leave.find(query);
    const stats = {
      total: all.length,
      pending: all.filter((l) => l.status === 'Pending').length,
      approved: all.filter((l) => l.status === 'Approved').length,
      rejected: all.filter((l) => l.status === 'Rejected').length,
      byType: {
        'Sick Leave': all.filter((l) => l.leaveType === 'Sick Leave').length,
        'Casual Leave': all.filter((l) => l.leaveType === 'Casual Leave').length,
        'Paid Leave': all.filter((l) => l.leaveType === 'Paid Leave').length,
        'Emergency Leave': all.filter((l) => l.leaveType === 'Emergency Leave').length,
      },
    };
    res.json({ success: true, data: stats });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { applyLeave, getLeaves, getLeaveById, updateLeave, deleteLeave, updateLeaveStatus, getLeaveStats };
