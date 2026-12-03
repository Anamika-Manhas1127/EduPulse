const mongoose = require('mongoose');
const User = require('../models/User');
const Student = require('../models/Student');
const { isMongoMode, getDatabaseStatus } = require('../config/db');
const { readStore, writeStore, generateId } = require('./localStore');
const {
  DEPARTMENTS,
  DEPARTMENT_SHORT_NAMES,
  YEARS_OF_STUDY,
  YEAR_SHORT_NAMES,
} = require('./constants');

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function sanitizeUser(user) {
  if (!user) return null;
  const obj = typeof user.toObject === 'function' ? user.toObject() : { ...user };
  delete obj.password;
  obj._id = String(obj._id);
  return obj;
}

function sanitizeStudent(student) {
  if (!student) return null;
  const obj = typeof student.toObject === 'function' ? student.toObject() : { ...student };
  obj._id = String(obj._id);
  return obj;
}

function createHttpError(message, statusCode) {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
}

// ==================== USER OPERATIONS ====================

async function findUserByEmail(email) {
  const normalizedEmail = email.trim().toLowerCase();
  if (isMongoMode()) {
    return User.findOne({ email: normalizedEmail });
  }
  const db = readStore();
  return db.users.find((u) => u.email.toLowerCase() === normalizedEmail) || null;
}

async function findUserById(id) {
  if (isMongoMode()) {
    if (!mongoose.Types.ObjectId.isValid(id)) return null;
    return User.findById(id);
  }
  const db = readStore();
  return db.users.find((u) => String(u._id) === String(id)) || null;
}

async function createUser({ fullName, email, passwordHash, role = 'Administrator', department = 'Academic Administration' }) {
  const normalizedEmail = email.trim().toLowerCase();

  if (isMongoMode()) {
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      throw createHttpError('An account with this email address already exists', 409);
    }
    const created = await User.create({
      fullName: fullName.trim(),
      email: normalizedEmail,
      password: passwordHash,
      role,
      department,
    });
    return sanitizeUser(created);
  }

  const db = readStore();
  const existing = db.users.find((u) => u.email.toLowerCase() === normalizedEmail);
  if (existing) {
    throw createHttpError('An account with this email address already exists', 409);
  }
  const now = new Date().toISOString();
  const newUser = {
    _id: generateId(),
    fullName: fullName.trim(),
    email: normalizedEmail,
    password: passwordHash,
    role,
    department,
    createdAt: now,
    updatedAt: now,
  };
  db.users.push(newUser);
  writeStore(db);
  return sanitizeUser(newUser);
}

async function updateUserById(id, updates) {
  if (isMongoMode()) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw createHttpError('User not found', 404);
    }
    const updated = await User.findByIdAndUpdate(
      id,
      { $set: updates },
      { new: true, runValidators: true }
    );
    if (!updated) throw createHttpError('User not found', 404);
    return sanitizeUser(updated);
  }

  const db = readStore();
  const index = db.users.findIndex((u) => String(u._id) === String(id));
  if (index === -1) throw createHttpError('User not found', 404);

  db.users[index] = {
    ...db.users[index],
    ...updates,
    updatedAt: new Date().toISOString(),
  };
  writeStore(db);
  return sanitizeUser(db.users[index]);
}

async function countUsers() {
  if (isMongoMode()) {
    return User.countDocuments();
  }
  const db = readStore();
  return db.users.length;
}

// ==================== STUDENT OPERATIONS ====================

async function getStudents({ search = '', department = '', year = '', page = 1, limit = 10, sortBy = 'createdAt', order = 'desc' }) {
  const parsedPage = Math.max(1, parseInt(page, 10) || 1);
  const parsedLimit = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));
  const sortOrder = order === 'asc' ? 1 : -1;
  const allowedSortFields = ['name', 'registerNumber', 'department', 'year', 'createdAt'];
  const safeSortField = allowedSortFields.includes(sortBy) ? sortBy : 'createdAt';

  if (isMongoMode()) {
    const query = {};
    if (search && search.trim()) {
      const regex = new RegExp(escapeRegex(search.trim()), 'i');
      query.$or = [
        { name: regex },
        { email: regex },
        { registerNumber: regex },
        { department: regex },
      ];
    }
    if (department && department.trim()) {
      query.department = department.trim();
    }
    if (year && year.trim()) {
      query.year = year.trim();
    }

    const total = await Student.countDocuments(query);
    const totalPages = Math.max(1, Math.ceil(total / parsedLimit));
    const currentPage = Math.min(parsedPage, totalPages);

    const students = await Student.find(query)
      .sort({ [safeSortField]: sortOrder })
      .skip((currentPage - 1) * parsedLimit)
      .limit(parsedLimit);

    return {
      students: students.map(sanitizeStudent),
      pagination: {
        total,
        page: currentPage,
        limit: parsedLimit,
        totalPages,
      },
    };
  }

  const db = readStore();
  let filtered = [...db.students];

  if (search && search.trim()) {
    const q = search.trim().toLowerCase();
    filtered = filtered.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.email.toLowerCase().includes(q) ||
        s.registerNumber.toLowerCase().includes(q) ||
        s.department.toLowerCase().includes(q)
    );
  }

  if (department && department.trim()) {
    filtered = filtered.filter((s) => s.department === department.trim());
  }

  if (year && year.trim()) {
    filtered = filtered.filter((s) => s.year === year.trim());
  }

  filtered.sort((a, b) => {
    const valA = String(a[safeSortField] || '').toLowerCase();
    const valB = String(b[safeSortField] || '').toLowerCase();
    if (valA < valB) return -1 * sortOrder;
    if (valA > valB) return 1 * sortOrder;
    return 0;
  });

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / parsedLimit));
  const currentPage = Math.min(parsedPage, totalPages);
  const start = (currentPage - 1) * parsedLimit;
  const paginated = filtered.slice(start, start + parsedLimit);

  return {
    students: paginated.map(sanitizeStudent),
    pagination: {
      total,
      page: currentPage,
      limit: parsedLimit,
      totalPages,
    },
  };
}

async function getStudentById(id) {
  if (isMongoMode()) {
    if (!mongoose.Types.ObjectId.isValid(id)) return null;
    const student = await Student.findById(id);
    return sanitizeStudent(student);
  }
  const db = readStore();
  const student = db.students.find((s) => String(s._id) === String(id));
  return sanitizeStudent(student);
}

async function createStudent(payload) {
  const normalizedRegNo = payload.registerNumber.trim().toUpperCase();
  const normalizedEmail = payload.email.trim().toLowerCase();

  if (isMongoMode()) {
    const existingReg = await Student.findOne({ registerNumber: normalizedRegNo });
    if (existingReg) {
      throw createHttpError(`Register number "${normalizedRegNo}" is already assigned to another student`, 409);
    }

    const created = await Student.create({
      name: payload.name.trim(),
      email: normalizedEmail,
      phone: payload.phone.trim(),
      department: payload.department.trim(),
      registerNumber: normalizedRegNo,
      year: payload.year.trim(),
      createdBy: payload.createdBy || null,
    });
    return sanitizeStudent(created);
  }

  const db = readStore();
  const existingReg = db.students.find(
    (s) => s.registerNumber.toUpperCase() === normalizedRegNo
  );
  if (existingReg) {
    throw createHttpError(`Register number "${normalizedRegNo}" is already assigned to another student`, 409);
  }

  const now = new Date().toISOString();
  const newStudent = {
    _id: generateId(),
    name: payload.name.trim(),
    email: normalizedEmail,
    phone: payload.phone.trim(),
    department: payload.department.trim(),
    registerNumber: normalizedRegNo,
    year: payload.year.trim(),
    createdBy: payload.createdBy || null,
    createdAt: now,
    updatedAt: now,
  };
  db.students.push(newStudent);
  writeStore(db);
  return sanitizeStudent(newStudent);
}

async function updateStudent(id, payload) {
  const normalizedRegNo = payload.registerNumber.trim().toUpperCase();
  const normalizedEmail = payload.email.trim().toLowerCase();

  if (isMongoMode()) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw createHttpError('Student not found', 404);
    }
    const duplicate = await Student.findOne({
      registerNumber: normalizedRegNo,
      _id: { $ne: id },
    });
    if (duplicate) {
      throw createHttpError(`Register number "${normalizedRegNo}" is already assigned to another student`, 409);
    }

    const updated = await Student.findByIdAndUpdate(
      id,
      {
        $set: {
          name: payload.name.trim(),
          email: normalizedEmail,
          phone: payload.phone.trim(),
          department: payload.department.trim(),
          registerNumber: normalizedRegNo,
          year: payload.year.trim(),
        },
      },
      { new: true, runValidators: true }
    );
    if (!updated) throw createHttpError('Student not found', 404);
    return sanitizeStudent(updated);
  }

  const db = readStore();
  const index = db.students.findIndex((s) => String(s._id) === String(id));
  if (index === -1) {
    throw createHttpError('Student not found', 404);
  }

  const duplicate = db.students.find(
    (s) => s.registerNumber.toUpperCase() === normalizedRegNo && String(s._id) !== String(id)
  );
  if (duplicate) {
    throw createHttpError(`Register number "${normalizedRegNo}" is already assigned to another student`, 409);
  }

  db.students[index] = {
    ...db.students[index],
    name: payload.name.trim(),
    email: normalizedEmail,
    phone: payload.phone.trim(),
    department: payload.department.trim(),
    registerNumber: normalizedRegNo,
    year: payload.year.trim(),
    updatedAt: new Date().toISOString(),
  };
  writeStore(db);
  return sanitizeStudent(db.students[index]);
}

async function deleteStudent(id) {
  if (isMongoMode()) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw createHttpError('Student not found', 404);
    }
    const deleted = await Student.findByIdAndDelete(id);
    if (!deleted) throw createHttpError('Student not found', 404);
    return sanitizeStudent(deleted);
  }

  const db = readStore();
  const index = db.students.findIndex((s) => String(s._id) === String(id));
  if (index === -1) {
    throw createHttpError('Student not found', 404);
  }
  const [deleted] = db.students.splice(index, 1);
  writeStore(db);
  return sanitizeStudent(deleted);
}

// ==================== DASHBOARD STATS ====================

async function getDashboardStats() {
  let allStudents = [];

  if (isMongoMode()) {
    allStudents = await Student.find({}).sort({ createdAt: -1 }).lean();
  } else {
    const db = readStore();
    allStudents = [...db.students].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  const deptCounts = Object.fromEntries(DEPARTMENTS.map((dept) => [dept, 0]));
  const yearCounts = Object.fromEntries(YEARS_OF_STUDY.map((yr) => [yr, 0]));

  for (const student of allStudents) {
    if (Object.prototype.hasOwnProperty.call(deptCounts, student.department)) {
      deptCounts[student.department] += 1;
    }
    if (Object.prototype.hasOwnProperty.call(yearCounts, student.year)) {
      yearCounts[student.year] += 1;
    }
  }

  const departmentDistribution = DEPARTMENTS.map((department) => ({
    department,
    shortName: DEPARTMENT_SHORT_NAMES[department],
    count: deptCounts[department],
  }));

  const yearDistribution = YEARS_OF_STUDY.map((year) => ({
    year,
    shortName: YEAR_SHORT_NAMES[year],
    count: yearCounts[year],
  }));

  const activeDepartmentsCount = departmentDistribution.filter((d) => d.count > 0).length;
  const dbStatus = getDatabaseStatus();

  return {
    totalStudents: allStudents.length,
    activeDepartmentsCount,
    totalDepartmentsCount: DEPARTMENTS.length,
    firstYearCount: yearCounts['First Year'] || 0,
    secondYearCount: yearCounts['Second Year'] || 0,
    thirdYearCount: yearCounts['Third Year'] || 0,
    fourthYearCount: yearCounts['Fourth Year'] || 0,
    departmentDistribution,
    yearDistribution,
    recentStudents: allStudents.slice(0, 5).map(sanitizeStudent),
    dbStatus,
  };
}

module.exports = {
  sanitizeUser,
  findUserByEmail,
  findUserById,
  createUser,
  updateUserById,
  countUsers,
  getStudents,
  getStudentById,
  createStudent,
  updateStudent,
  deleteStudent,
  getDashboardStats,
};
