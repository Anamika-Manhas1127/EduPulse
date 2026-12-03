import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users,
  Building2,
  GraduationCap,
  BookOpenCheck,
  UserPlus,
  ArrowRight,
  Eye,
  RefreshCw,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { dashboardAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import StatCard from '../components/StatCard';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';
import { DepartmentBadge, StudentAvatar, YearBadge } from '../components/Badges';
import { DEPARTMENT_COLORS, YEAR_COLORS, formatDate } from '../utils/constants';

const CustomBarTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  const item = payload[0].payload;
  return (
    <div
      style={{
        background: '#0f172a',
        color: '#ffffff',
        padding: '10px 14px',
        borderRadius: 10,
        fontSize: '0.82rem',
        boxShadow: '0 8px 24px rgba(15, 23, 42, 0.25)',
      }}
    >
      <div style={{ fontWeight: 700, marginBottom: 3 }}>{item.department}</div>
      <div style={{ color: '#cbd5e1' }}>
        Students: <strong style={{ color: '#ffffff' }}>{item.count}</strong>
      </div>
    </div>
  );
};

const CustomPieTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  const item = payload[0].payload;
  return (
    <div
      style={{
        background: '#0f172a',
        color: '#ffffff',
        padding: '10px 14px',
        borderRadius: 10,
        fontSize: '0.82rem',
        boxShadow: '0 8px 24px rgba(15, 23, 42, 0.25)',
      }}
    >
      <div style={{ fontWeight: 700, marginBottom: 3 }}>{item.year}</div>
      <div style={{ color: '#cbd5e1' }}>
        Enrolled: <strong style={{ color: '#ffffff' }}>{item.count}</strong>
      </div>
    </div>
  );
};

export default function DashboardPage() {
  const { user, setDbStatus } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchStats = async (isManual = false) => {
    if (isManual) setRefreshing(true);
    try {
      const res = await dashboardAPI.getStats();
      setStats(res.data);
      if (res.data?.dbStatus) {
        setDbStatus(res.data.dbStatus);
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to load dashboard statistics', 'error');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  if (loading) {
    return <Loader message="Calculating live student analytics..." />;
  }

  const departmentData = stats?.departmentDistribution || [];
  const yearData = stats?.yearDistribution || [];
  const recentStudents = stats?.recentStudents || [];
  const totalStudents = stats?.totalStudents || 0;

  return (
    <div>
      {/* Welcome & Quick Action Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">
            Welcome back, {user?.fullName?.split(' ')[0] || 'Administrator'}
          </h1>
          <p className="page-subtitle">
            Real-time overview of student enrollments, department distribution, and academic cohorts.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => fetchStats(true)}
            disabled={refreshing}
          >
            <RefreshCw size={16} className={refreshing ? 'spin' : ''} />
            Refresh
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => navigate('/students/add')}
          >
            <UserPlus size={17} />
            Add New Student
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="stats-grid">
        <StatCard
          label="Total Students"
          value={totalStudents}
          helper="Across all academic years"
          icon={Users}
          iconBg="#EEF2FF"
          iconColor="#4F46E5"
        />
        <StatCard
          label="Departments"
          value={stats?.activeDepartmentsCount || 0}
          helper={`Out of ${stats?.totalDepartmentsCount || 6} branches active`}
          icon={Building2}
          iconBg="#F3E8FF"
          iconColor="#7C3AED"
        />
        <StatCard
          label="First-Year Students"
          value={stats?.firstYearCount || 0}
          helper="Freshman engineering cohort"
          icon={GraduationCap}
          iconBg="#DBEAFE"
          iconColor="#2563EB"
        />
        <StatCard
          label="Second-Year Students"
          value={stats?.secondYearCount || 0}
          helper="Sophomore engineering cohort"
          icon={BookOpenCheck}
          iconBg="#ECFDF5"
          iconColor="#059669"
        />
      </div>

      {/* Charts Section */}
      <div className="charts-grid">
        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Department-wise Student Distribution</h2>
              <p className="card-subtitle">Live headcount across all 6 engineering branches</p>
            </div>
          </div>
          <div className="card-body" style={{ height: 320 }}>
            {totalStudents === 0 ? (
              <EmptyState
                title="No chart data yet"
                description="Add your first student to visualize department enrollment."
                actionLabel="Add Student"
                onAction={() => navigate('/students/add')}
              />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={departmentData} margin={{ top: 10, right: 12, left: -16, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis
                    dataKey="shortName"
                    tick={{ fill: '#475569', fontSize: 12, fontWeight: 600 }}
                    axisLine={{ stroke: '#cbd5e1' }}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fill: '#64748b', fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip content={<CustomBarTooltip />} cursor={{ fill: 'rgba(79, 70, 229, 0.06)' }} />
                  <Bar dataKey="count" radius={[8, 8, 0, 0]} maxBarSize={48}>
                    {departmentData.map((entry) => (
                      <Cell
                        key={entry.department}
                        fill={DEPARTMENT_COLORS[entry.department]?.chart || '#4F46E5'}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Year-wise Student Distribution</h2>
              <p className="card-subtitle">Breakdown across 1st to 4th academic years</p>
            </div>
          </div>
          <div className="card-body">
            {totalStudents === 0 ? (
              <EmptyState
                title="No cohort data yet"
                description="Academic year breakdown updates automatically as students are added."
              />
            ) : (
              <>
                <div style={{ height: 200 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={yearData}
                        dataKey="count"
                        nameKey="year"
                        cx="50%"
                        cy="50%"
                        innerRadius={54}
                        outerRadius={84}
                        paddingAngle={3}
                      >
                        {yearData.map((entry) => (
                          <Cell
                            key={entry.year}
                            fill={YEAR_COLORS[entry.year]?.chart || '#4F46E5'}
                          />
                        ))}
                      </Pie>
                      <Tooltip content={<CustomPieTooltip />} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 10 }}>
                  {yearData.map((item) => {
                    const color = YEAR_COLORS[item.year]?.chart || '#4F46E5';
                    const pct = totalStudents > 0 ? Math.round((item.count / totalStudents) * 100) : 0;
                    return (
                      <div
                        key={item.year}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          padding: '8px 11px',
                          borderRadius: 10,
                          background: '#f8fafc',
                          border: '1px solid #e2e8f0',
                          fontSize: '0.8rem',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                          <span
                            style={{
                              width: 9,
                              height: 9,
                              borderRadius: '50%',
                              backgroundColor: color,
                              flexShrink: 0,
                            }}
                          />
                          <span style={{ fontWeight: 600, color: '#1e293b' }}>{item.shortName}</span>
                        </div>
                        <span style={{ fontWeight: 700, color: '#0f172a' }}>
                          {item.count} <span style={{ color: '#94a3b8', fontWeight: 500 }}>({pct}%)</span>
                        </span>
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Recently Added Students */}
      <div className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">Recently Added Students</h2>
            <p className="card-subtitle">Latest 5 student registrations in the system</p>
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => navigate('/students')}
          >
            View All Students
            <ArrowRight size={15} />
          </button>
        </div>

        {recentStudents.length === 0 ? (
          <EmptyState
            title="No students added yet"
            description="Get started by adding your first student record to the system."
            actionLabel="Add Student"
            onAction={() => navigate('/students/add')}
          />
        ) : (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Register No</th>
                  <th>Department</th>
                  <th>Year of Study</th>
                  <th>Added On</th>
                  <th style={{ textAlign: 'right' }}>Profile</th>
                </tr>
              </thead>
              <tbody>
                {recentStudents.map((student) => (
                  <tr key={student._id}>
                    <td>
                      <div className="student-cell">
                        <StudentAvatar name={student.name} department={student.department} />
                        <div>
                          <div style={{ fontWeight: 600, color: '#0f172a' }}>{student.name}</div>
                          <div style={{ fontSize: '0.78rem', color: '#64748b' }}>{student.email}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className="reg-badge">{student.registerNumber}</span>
                    </td>
                    <td>
                      <DepartmentBadge department={student.department} compact />
                    </td>
                    <td>
                      <YearBadge year={student.year} />
                    </td>
                    <td style={{ color: '#64748b', fontSize: '0.84rem' }}>
                      {formatDate(student.createdAt)}
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <button
                        type="button"
                        className="action-icon-btn"
                        title="View student profile"
                        onClick={() => navigate(`/students/${student._id}`)}
                      >
                        <Eye size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
