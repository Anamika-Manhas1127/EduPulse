const dataService = require('../utils/dataService');
const { getDatabaseStatus } = require('../config/db');
const {
  DEPARTMENTS,
  YEARS_OF_STUDY,
  EMAIL_REGEX,
  PHONE_REGEX,
} = require('../utils/constants');

function validateStudentPayload(body) {
  const errors = {};
  const { name, email, phone, department, registerNumber, year } = body || {};

  if (!name || !name.trim() || name.trim().length < 2) {
    errors.name = 'Student name must be at least 2 characters';
  }
  if (!email || !EMAIL_REGEX.test(email.trim())) {
    errors.email = 'Please provide a valid email address';
  }
  if (!phone || !PHONE_REGEX.test(phone.trim())) {
    errors.phone = 'Phone number must be 10 to 15 digits';
  }
  if (!department || !DEPARTMENTS.includes(department.trim())) {
    errors.department = 'Please select a valid engineering department';
  }
  if (!registerNumber || !registerNumber.trim() || registerNumber.trim().length < 3) {
    errors.registerNumber = 'Register number must be at least 3 characters';
  }
  if (!year || !YEARS_OF_STUDY.includes(year.trim())) {
    errors.year = 'Please select a valid year of study';
  }

  return errors;
}

// @desc    Create a new student
// @route   POST /api/students
// @access  Private
const createStudent = async (req, res, next) => {
  try {
    const errors = validateStudentPayload(req.body);
    if (Object.keys(errors).length > 0) {
      return res.status(400).json({
        success: false,
        message: Object.values(errors)[0],
        errors,
      });
    }

    const student = await dataService.createStudent({
      ...req.body,
      createdBy: req.user?._id || null,
    });

    return res.status(201).json({
      success: true,
      message: 'Student added successfully',
      student,
      dbStatus: getDatabaseStatus(),
    });
  } catch (error) {
    return next(error);
  }
};

// @desc    Get all students with search, filters, and pagination
// @route   GET /api/students
// @access  Private
const getStudents = async (req, res, next) => {
  try {
    const {
      search = '',
      department = '',
      year = '',
      page = 1,
      limit = 10,
      sortBy = 'createdAt',
      order = 'desc',
    } = req.query;

    const result = await dataService.getStudents({
      search,
      department,
      year,
      page,
      limit,
      sortBy,
      order,
    });

    return res.status(200).json({
      success: true,
      students: result.students,
      pagination: result.pagination,
      dbStatus: getDatabaseStatus(),
    });
  } catch (error) {
    return next(error);
  }
};

// @desc    Get single student details by ID
// @route   GET /api/students/:id
// @access  Private
const getStudentById = async (req, res, next) => {
  try {
    const student = await dataService.getStudentById(req.params.id);
    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student record not found',
      });
    }

    return res.status(200).json({
      success: true,
      student,
      dbStatus: getDatabaseStatus(),
    });
  } catch (error) {
    return next(error);
  }
};

// @desc    Update a student record
// @route   PUT /api/students/:id
// @access  Private
const updateStudent = async (req, res, next) => {
  try {
    const errors = validateStudentPayload(req.body);
    if (Object.keys(errors).length > 0) {
      return res.status(400).json({
        success: false,
        message: Object.values(errors)[0],
        errors,
      });
    }

    const updatedStudent = await dataService.updateStudent(req.params.id, req.body);

    return res.status(200).json({
      success: true,
      message: 'Student details updated successfully',
      student: updatedStudent,
      dbStatus: getDatabaseStatus(),
    });
  } catch (error) {
    return next(error);
  }
};

// @desc    Delete a student record
// @route   DELETE /api/students/:id
// @access  Private
const deleteStudent = async (req, res, next) => {
  try {
    const deletedStudent = await dataService.deleteStudent(req.params.id);

    return res.status(200).json({
      success: true,
      message: `${deletedStudent.name} has been removed from records`,
      student: deletedStudent,
      dbStatus: getDatabaseStatus(),
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  createStudent,
  getStudents,
  getStudentById,
  updateStudent,
  deleteStudent,
};
