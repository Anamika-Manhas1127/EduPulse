const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Student = require('../models/Student');
const { isMongoMode } = require('../config/db');
const { readStore, writeStore, generateId } = require('./localStore');

const DEMO_ADMIN = {
  fullName: 'Dr. Riya Sharma',
  email: 'admin@edupulse.edu',
  passwordPlain: 'Admin@123',
  role: 'Administrator',
  department: 'Computer Science and Engineering',
};

const SAMPLE_STUDENTS = [
  {
    name: 'Aarav Kulkarni',
    email: 'aarav.kulkarni@edupulse.edu',
    phone: '9876543210',
    department: 'Computer Science and Engineering',
    registerNumber: '1EP23CS001',
    year: 'Second Year',
  },
  {
    name: 'Diya Nair',
    email: 'diya.nair@edupulse.edu',
    phone: '9876543211',
    department: 'Computer Science and Engineering',
    registerNumber: '1EP24CS014',
    year: 'First Year',
  },
  {
    name: 'Rohan Deshmukh',
    email: 'rohan.deshmukh@edupulse.edu',
    phone: '9876543212',
    department: 'Information Science and Engineering',
    registerNumber: '1EP23IS022',
    year: 'Second Year',
  },
  {
    name: 'Ananya Verma',
    email: 'ananya.verma@edupulse.edu',
    phone: '9876543213',
    department: 'Electronics and Communication Engineering',
    registerNumber: '1EP22EC009',
    year: 'Third Year',
  },
  {
    name: 'Kabir Malhotra',
    email: 'kabir.malhotra@edupulse.edu',
    phone: '9876543214',
    department: 'Mechanical Engineering',
    registerNumber: '1EP21ME041',
    year: 'Fourth Year',
  },
  {
    name: 'Sneha Iyer',
    email: 'sneha.iyer@edupulse.edu',
    phone: '9876543215',
    department: 'Computer Science and Engineering',
    registerNumber: '1EP22CS037',
    year: 'Third Year',
  },
  {
    name: 'Vikramaditya Rao',
    email: 'vikram.rao@edupulse.edu',
    phone: '9876543216',
    department: 'Electrical and Electronics Engineering',
    registerNumber: '1EP24EE005',
    year: 'First Year',
  },
  {
    name: 'Meera Krishnan',
    email: 'meera.krishnan@edupulse.edu',
    phone: '9876543217',
    department: 'Information Science and Engineering',
    registerNumber: '1EP24IS018',
    year: 'First Year',
  },
  {
    name: 'Siddharth Joshi',
    email: 'siddharth.joshi@edupulse.edu',
    phone: '9876543218',
    department: 'Civil Engineering',
    registerNumber: '1EP23CV011',
    year: 'Second Year',
  },
  {
    name: 'Ishita Banerjee',
    email: 'ishita.banerjee@edupulse.edu',
    phone: '9876543219',
    department: 'Electronics and Communication Engineering',
    registerNumber: '1EP21EC029',
    year: 'Fourth Year',
  },
  {
    name: 'Arjun Menon',
    email: 'arjun.menon@edupulse.edu',
    phone: '9876543220',
    department: 'Computer Science and Engineering',
    registerNumber: '1EP23CS048',
    year: 'Second Year',
  },
  {
    name: 'Pooja Choudhary',
    email: 'pooja.choudhary@edupulse.edu',
    phone: '9876543221',
    department: 'Electrical and Electronics Engineering',
    registerNumber: '1EP22EE019',
    year: 'Third Year',
  },
];

async function seedInitialData() {
  const passwordHash = await bcrypt.hash(DEMO_ADMIN.passwordPlain, 10);

  if (isMongoMode()) {
    const existingAdmin = await User.findOne({ email: DEMO_ADMIN.email });
    let adminId = existingAdmin ? String(existingAdmin._id) : null;

    if (!existingAdmin) {
      const userCount = await User.countDocuments();
      if (userCount === 0) {
        const createdAdmin = await User.create({
          fullName: DEMO_ADMIN.fullName,
          email: DEMO_ADMIN.email,
          password: passwordHash,
          role: DEMO_ADMIN.role,
          department: DEMO_ADMIN.department,
        });
        adminId = String(createdAdmin._id);
        console.log(`[Seed] Created demo admin account (${DEMO_ADMIN.email})`);
      }
    }

    const studentCount = await Student.countDocuments();
    if (studentCount === 0) {
      const now = Date.now();
      const docs = SAMPLE_STUDENTS.map((student, idx) => ({
        ...student,
        createdBy: adminId,
        createdAt: new Date(now - (SAMPLE_STUDENTS.length - idx) * 3600000),
        updatedAt: new Date(now - (SAMPLE_STUDENTS.length - idx) * 3600000),
      }));
      await Student.insertMany(docs);
      console.log(`[Seed] Inserted ${docs.length} sample student records into MongoDB`);
    }
    return;
  }

  // Local Demo Mode (JSON store)
  const db = readStore();
  let modified = false;

  if (db.users.length === 0) {
    const now = new Date().toISOString();
    const adminUser = {
      _id: generateId(),
      fullName: DEMO_ADMIN.fullName,
      email: DEMO_ADMIN.email,
      password: passwordHash,
      role: DEMO_ADMIN.role,
      department: DEMO_ADMIN.department,
      createdAt: now,
      updatedAt: now,
    };
    db.users.push(adminUser);
    modified = true;
    console.log(`[Seed] Created demo admin account (${DEMO_ADMIN.email}) in Local Demo Mode`);
  }

  if (!db.meta?.seeded && db.students.length === 0) {
    const now = Date.now();
    const adminId = db.users[0]?._id || null;
    const seededStudents = SAMPLE_STUDENTS.map((student, idx) => {
      const timestamp = new Date(now - (SAMPLE_STUDENTS.length - idx) * 3600000).toISOString();
      return {
        _id: generateId(),
        ...student,
        createdBy: adminId,
        createdAt: timestamp,
        updatedAt: timestamp,
      };
    });
    db.students.push(...seededStudents);
    db.meta = { ...(db.meta || {}), seeded: true };
    modified = true;
    console.log(`[Seed] Inserted ${seededStudents.length} sample student records into Local Demo Store`);
  }

  if (modified) {
    writeStore(db);
  }
}

module.exports = {
  seedInitialData,
  DEMO_ADMIN_EMAIL: DEMO_ADMIN.email,
};
