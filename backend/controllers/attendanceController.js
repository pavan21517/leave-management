const Attendance = require('../models/Attendance');
const User = require('../models/User');

const getToday = () => new Date().toISOString().slice(0, 10);

const getStatus = (checkInTime) => {
  if (!checkInTime) return 'Absent';
  const hour = new Date(checkInTime).getHours();
  if (hour >= 10) return 'Late';
  return 'Present';
};

// @desc  Mark Check-In
// @route POST /api/attendance/checkin
const checkIn = async (req, res) => {
  try {
    const date = getToday();
    const existing = await Attendance.findOne({ employee: req.user._id, date });
    if (existing) {
      return res.status(400).json({ success: false, message: 'You have already checked in today' });
    }
    const now = new Date();
    const timeStr = now.toTimeString().slice(0, 5);
    const status = getStatus(now);
    const attendance = await Attendance.create({
      employee: req.user._id,
      date,
      checkIn: timeStr,
      checkInTime: now,
      status,
    });
    res.status(201).json({ success: true, message: `Checked in at ${timeStr}`, data: attendance });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc  Mark Check-Out
// @route PUT /api/attendance/checkout
const checkOut = async (req, res) => {
  try {
    const date = getToday();
    const attendance = await Attendance.findOne({ employee: req.user._id, date });
    if (!attendance) {
      return res.status(404).json({ success: false, message: 'No check-in found for today' });
    }
    if (attendance.checkOut) {
      return res.status(400).json({ success: false, message: 'You have already checked out today' });
    }
    const now = new Date();
    const timeStr = now.toTimeString().slice(0, 5);
    const diffMs = now - new Date(attendance.checkInTime);
    const workHours = parseFloat((diffMs / (1000 * 60 * 60)).toFixed(2));
    const status = workHours < 4 ? 'Half Day' : attendance.status;

    attendance.checkOut = timeStr;
    attendance.checkOutTime = now;
    attendance.workHours = workHours;
    attendance.status = status;
    await attendance.save();

    res.json({ success: true, message: `Checked out at ${timeStr}. Worked ${workHours} hrs`, data: attendance });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc  Get attendance (employee: own | admin: all with filters)
// @route GET /api/attendance
const getAttendance = async (req, res) => {
  try {
    const { month, year, status, employeeId, page = 1, limit = 20 } = req.query;
    let query = {};

    if (req.user.role === 'employee') {
      query.employee = req.user._id;
    } else if (employeeId) {
      query.employee = employeeId;
    }

    if (month && year) {
      const start = `${year}-${String(month).padStart(2, '0')}-01`;
      const end = `${year}-${String(month).padStart(2, '0')}-31`;
      query.date = { $gte: start, $lte: end };
    }
    if (status) query.status = status;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await Attendance.countDocuments(query);
    const records = await Attendance.find(query)
      .populate('employee', 'name email department avatar')
      .sort({ date: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    res.json({
      success: true,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / parseInt(limit)),
      data: records,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc  Today's attendance status
// @route GET /api/attendance/today
const getTodayAttendance = async (req, res) => {
  try {
    const date = getToday();
    const record = await Attendance.findOne({ employee: req.user._id, date });
    res.json({ success: true, data: record || null });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc  Monthly stats
// @route GET /api/attendance/stats
const getAttendanceStats = async (req, res) => {
  try {
    const { month, year, employeeId } = req.query;
    const empId = req.user.role === 'admin' && employeeId ? employeeId : req.user._id;

    const m = month || new Date().getMonth() + 1;
    const y = year || new Date().getFullYear();
    const start = `${y}-${String(m).padStart(2, '0')}-01`;
    const end = `${y}-${String(m).padStart(2, '0')}-31`;

    const records = await Attendance.find({ employee: empId, date: { $gte: start, $lte: end } });
    const stats = {
      total: records.length,
      present: records.filter((r) => r.status === 'Present').length,
      late: records.filter((r) => r.status === 'Late').length,
      halfDay: records.filter((r) => r.status === 'Half Day').length,
      absent: records.filter((r) => r.status === 'Absent').length,
      totalWorkHours: parseFloat(records.reduce((sum, r) => sum + (r.workHours || 0), 0).toFixed(2)),
    };
    res.json({ success: true, data: stats });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc  Admin: get all attendance stats overview
// @route GET /api/attendance/admin-stats
const getAdminStats = async (req, res) => {
  try {
    const date = getToday();
    const todayRecords = await Attendance.find({ date });
    const totalEmployees = await User.countDocuments({ role: 'employee' });
    res.json({
      success: true,
      data: {
        totalEmployees,
        presentToday: todayRecords.filter((r) => r.status === 'Present' || r.status === 'Late').length,
        lateToday: todayRecords.filter((r) => r.status === 'Late').length,
        absentToday: totalEmployees - todayRecords.length,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { checkIn, checkOut, getAttendance, getTodayAttendance, getAttendanceStats, getAdminStats };
