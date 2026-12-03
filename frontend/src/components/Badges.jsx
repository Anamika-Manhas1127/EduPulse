import {
  DEPARTMENT_COLORS,
  DEPARTMENT_SHORT,
  YEAR_COLORS,
  getInitials,
} from '../utils/constants';

export function DepartmentBadge({ department, compact = false }) {
  const palette = DEPARTMENT_COLORS[department] || {
    bg: '#F1F5F9',
    text: '#334155',
    border: '#CBD5E1',
  };
  const label = compact ? DEPARTMENT_SHORT[department] || department : department;

  return (
    <span
      className="pill-badge"
      title={department}
      style={{
        backgroundColor: palette.bg,
        color: palette.text,
        border: `1px solid ${palette.border}`,
      }}
    >
      {label}
    </span>
  );
}

export function YearBadge({ year }) {
  const palette = YEAR_COLORS[year] || {
    bg: '#F1F5F9',
    text: '#334155',
    border: '#CBD5E1',
  };

  return (
    <span
      className="pill-badge"
      style={{
        backgroundColor: palette.bg,
        color: palette.text,
        border: `1px solid ${palette.border}`,
      }}
    >
      {year}
    </span>
  );
}

export function StudentAvatar({ name, department, size = 38 }) {
  const palette = DEPARTMENT_COLORS[department] || {
    bg: '#EEF2FF',
    text: '#4338CA',
  };

  return (
    <div
      className="student-avatar"
      style={{
        width: size,
        height: size,
        backgroundColor: palette.bg,
        color: palette.text,
        fontSize: size >= 56 ? '1.2rem' : '0.82rem',
        borderRadius: size >= 56 ? 16 : 10,
      }}
    >
      {getInitials(name)}
    </div>
  );
}
