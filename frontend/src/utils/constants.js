export const DEPARTMENTS = [
  'Computer Science and Engineering',
  'Information Science and Engineering',
  'Electronics and Communication Engineering',
  'Electrical and Electronics Engineering',
  'Mechanical Engineering',
  'Civil Engineering',
];

export const DEPARTMENT_SHORT = {
  'Computer Science and Engineering': 'CSE',
  'Information Science and Engineering': 'ISE',
  'Electronics and Communication Engineering': 'ECE',
  'Electrical and Electronics Engineering': 'EEE',
  'Mechanical Engineering': 'MECH',
  'Civil Engineering': 'CIVIL',
};

export const DEPARTMENT_COLORS = {
  'Computer Science and Engineering': {
    bg: '#EEF2FF',
    text: '#4338CA',
    border: '#C7D2FE',
    chart: '#4F46E5',
  },
  'Information Science and Engineering': {
    bg: '#F3E8FF',
    text: '#7E22CE',
    border: '#DDD6FE',
    chart: '#7C3AED',
  },
  'Electronics and Communication Engineering': {
    bg: '#E0F2FE',
    text: '#0369A1',
    border: '#BAE6FD',
    chart: '#0284C7',
  },
  'Electrical and Electronics Engineering': {
    bg: '#FEF3C7',
    text: '#B45309',
    border: '#FDE68A',
    chart: '#D97706',
  },
  'Mechanical Engineering': {
    bg: '#FCE7F3',
    text: '#BE185D',
    border: '#FBCFE8',
    chart: '#DB2777',
  },
  'Civil Engineering': {
    bg: '#ECFDF5',
    text: '#047857',
    border: '#A7F3D0',
    chart: '#059669',
  },
};

export const YEARS_OF_STUDY = [
  'First Year',
  'Second Year',
  'Third Year',
  'Fourth Year',
];

export const YEAR_COLORS = {
  'First Year': { bg: '#DBEAFE', text: '#1D4ED8', border: '#BFDBFE', chart: '#3B82F6' },
  'Second Year': { bg: '#EDE9FE', text: '#6D28D9', border: '#DDD6FE', chart: '#7C3AED' },
  'Third Year': { bg: '#D1FAE5', text: '#047857', border: '#A7F3D0', chart: '#10B981' },
  'Fourth Year': { bg: '#FEF3C7', text: '#B45309', border: '#FDE68A', chart: '#F59E0B' },
};

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const PHONE_REGEX = /^[0-9+\-\s()]{10,15}$/;

export function getInitials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'ST';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function formatDate(dateString) {
  if (!dateString) return '—';
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function exportStudentsToCSV(students) {
  const headers = ['Name', 'Register Number', 'Email', 'Phone', 'Department', 'Year of Study', 'Added On'];
  const escapeCSV = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;

  const rows = students.map((s) =>
    [
      escapeCSV(s.name),
      escapeCSV(s.registerNumber),
      escapeCSV(s.email),
      escapeCSV(s.phone),
      escapeCSV(s.department),
      escapeCSV(s.year),
      escapeCSV(formatDate(s.createdAt)),
    ].join(',')
  );

  const csvContent = [headers.join(','), ...rows].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `edupulse_students_${new Date().toISOString().slice(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
