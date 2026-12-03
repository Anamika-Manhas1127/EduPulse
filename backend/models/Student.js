const mongoose = require('mongoose');
const { DEPARTMENTS, YEARS_OF_STUDY } = require('../utils/constants');

const studentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Student name is required'],
      trim: true,
      minlength: [2, 'Student name must be at least 2 characters'],
      maxlength: [100, 'Student name cannot exceed 100 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email address is required'],
      lowercase: true,
      trim: true,
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true,
    },
    department: {
      type: String,
      required: [true, 'Department is required'],
      enum: {
        values: DEPARTMENTS,
        message: 'Invalid department selected',
      },
    },
    registerNumber: {
      type: String,
      required: [true, 'Register number is required'],
      unique: true,
      uppercase: true,
      trim: true,
    },
    year: {
      type: String,
      required: [true, 'Year of study is required'],
      enum: {
        values: YEARS_OF_STUDY,
        message: 'Invalid year of study selected',
      },
    },
    createdBy: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

studentSchema.index({ name: 'text', email: 'text', registerNumber: 'text', department: 'text' });

module.exports = mongoose.model('Student', studentSchema);
