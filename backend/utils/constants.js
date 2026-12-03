const DEPARTMENTS = [
  'Computer Science and Engineering',
  'Information Science and Engineering',
  'Electronics and Communication Engineering',
  'Electrical and Electronics Engineering',
  'Mechanical Engineering',
  'Civil Engineering',
];

const DEPARTMENT_SHORT_NAMES = {
  'Computer Science and Engineering': 'CSE',
  'Information Science and Engineering': 'ISE',
  'Electronics and Communication Engineering': 'ECE',
  'Electrical and Electronics Engineering': 'EEE',
  'Mechanical Engineering': 'MECH',
  'Civil Engineering': 'CIVIL',
};

const YEARS_OF_STUDY = [
  'First Year',
  'Second Year',
  'Third Year',
  'Fourth Year',
];

const YEAR_SHORT_NAMES = {
  'First Year': '1st Year',
  'Second Year': '2nd Year',
  'Third Year': '3rd Year',
  'Fourth Year': '4th Year',
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[0-9+\-\s()]{10,15}$/;

module.exports = {
  DEPARTMENTS,
  DEPARTMENT_SHORT_NAMES,
  YEARS_OF_STUDY,
  YEAR_SHORT_NAMES,
  EMAIL_REGEX,
  PHONE_REGEX,
};
