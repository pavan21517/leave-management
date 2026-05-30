const User = require('../models/User');

// @desc  Get all employees (admin only)
// @route GET /api/employees
const getEmployees = async (req, res) => {
  try {
    const { search, department, page = 1, limit = 10, sort = '-createdAt' } = req.query;
    let query = { role: 'employee' };
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }
    if (department) query.department = department;
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await User.countDocuments(query);
    const employees = await User.find(query)
      .select('-password')
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit));
    res.json({ success: true, total, page: parseInt(page), pages: Math.ceil(total / parseInt(limit)), data: employees });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc  Get single employee
// @route GET /api/employees/:id
const getEmployeeById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) return res.status(404).json({ success: false, message: 'Employee not found' });
    res.json({ success: true, data: user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc  Update employee (admin)
// @route PUT /api/employees/:id
const updateEmployee = async (req, res) => {
  try {
    const { name, department, position, phone, isActive, role } = req.body;
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'Employee not found' });
    user.name = name || user.name;
    user.department = department || user.department;
    user.position = position || user.position;
    user.phone = phone || user.phone;
    if (typeof isActive !== 'undefined') user.isActive = isActive;
    if (role) user.role = role;
    const updated = await user.save();
    res.json({ success: true, message: 'Employee updated', data: updated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc  Delete employee (admin)
// @route DELETE /api/employees/:id
const deleteEmployee = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'Employee not found' });
    await user.deleteOne();
    res.json({ success: true, message: 'Employee deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc  Get departments list
// @route GET /api/employees/departments
const getDepartments = async (req, res) => {
  try {
    const departments = await User.distinct('department');
    res.json({ success: true, data: departments });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { getEmployees, getEmployeeById, updateEmployee, deleteEmployee, getDepartments };
