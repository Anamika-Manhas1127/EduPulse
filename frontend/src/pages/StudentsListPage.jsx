import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Search,
  UserPlus,
  Eye,
  Pencil,
  Trash2,
  FilterX,
  Download,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { studentsAPI } from '../services/api';
import { useDebounce } from '../hooks/useDebounce';
import { useToast } from '../context/ToastContext';
import {
  DEPARTMENTS,
  YEARS_OF_STUDY,
  exportStudentsToCSV,
} from '../utils/constants';
import { DepartmentBadge, StudentAvatar, YearBadge } from '../components/Badges';
import ConfirmModal from '../components/ConfirmModal';
import EmptyState from '../components/EmptyState';
import Loader from '../components/Loader';

export default function StudentsListPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [department, setDepartment] = useState(searchParams.get('department') || '');
  const [year, setYear] = useState(searchParams.get('year') || '');
  const [page, setPage] = useState(Number(searchParams.get('page')) || 1);
  const debouncedSearch = useDebounce(search, 250);

  const [students, setStudents] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, limit: 8, totalPages: 1 });
  const [loading, setLoading] = useState(true);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Sync URL query param if navigated from topbar search
  useEffect(() => {
    const urlSearch = searchParams.get('search') || '';
    if (urlSearch !== search) {
      setSearch(urlSearch);
      setPage(1);
    }
  }, [searchParams]);

  const fetchStudents = useCallback(async () => {
    setLoading(true);
    try {
      const res = await studentsAPI.getAll({
        search: debouncedSearch,
        department,
        year,
        page,
        limit: 8,
      });
      setStudents(res.data?.students || []);
      setPagination(res.data?.pagination || { total: 0, page: 1, limit: 8, totalPages: 1 });
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to fetch student records', 'error');
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, department, year, page, showToast]);

  useEffect(() => {
    fetchStudents();
  }, [fetchStudents]);

  const handleClearFilters = () => {
    setSearch('');
    setDepartment('');
    setYear('');
    setPage(1);
    setSearchParams({});
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await studentsAPI.remove(deleteTarget._id);
      showToast(`${deleteTarget.name} was deleted successfully.`, 'success');
      setDeleteTarget(null);
      fetchStudents();
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not delete student', 'error');
    } finally {
      setDeleting(false);
    }
  };

  const handleExportCSV = async () => {
    try {
      const res = await studentsAPI.getAll({
        search: debouncedSearch,
        department,
        year,
        page: 1,
        limit: 100,
      });
      const list = res.data?.students || [];
      if (list.length === 0) {
        showToast('No student records to export.', 'warning');
        return;
      }
      exportStudentsToCSV(list);
      showToast(`Exported ${list.length} student records to CSV.`, 'success');
    } catch {
      showToast('Failed to export CSV', 'error');
    }
  };

  const hasActiveFilters = Boolean(search || department || year);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">All Students</h1>
          <p className="page-subtitle">
            Browse, search, filter, update, and manage enrolled student records ({pagination.total} total)
          </p>
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-secondary" onClick={handleExportCSV}>
            <Download size={16} />
            Export CSV
          </button>
          <button type="button" className="btn btn-primary" onClick={() => navigate('/students/add')}>
            <UserPlus size={17} />
            Add Student
          </button>
        </div>
      </div>

      <div className="card">
        {/* Search & Filters */}
        <div className="table-toolbar">
          <div className="filter-controls">
            <div className="input-wrapper" style={{ flex: '1 1 260px', maxWidth: 360 }}>
              <Search size={16} className="input-icon" />
              <input
                type="text"
                className="form-input has-icon"
                style={{ height: 40 }}
                placeholder="Search name, register no, email, dept..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
              />
            </div>

            <select
              className="form-select"
              style={{ width: 'auto', minWidth: 210, height: 40 }}
              value={department}
              onChange={(e) => {
                setDepartment(e.target.value);
                setPage(1);
              }}
              aria-label="Filter by department"
            >
              <option value="">All Departments</option>
              {DEPARTMENTS.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>

            <select
              className="form-select"
              style={{ width: 'auto', minWidth: 155, height: 40 }}
              value={year}
              onChange={(e) => {
                setYear(e.target.value);
                setPage(1);
              }}
              aria-label="Filter by academic year"
            >
              <option value="">All Years</option>
              {YEARS_OF_STUDY.map((yr) => (
                <option key={yr} value={yr}>
                  {yr}
                </option>
              ))}
            </select>

            {hasActiveFilters && (
              <button type="button" className="btn btn-ghost btn-sm" onClick={handleClearFilters}>
                <FilterX size={15} />
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Table Content */}
        {loading ? (
          <Loader message="Loading students directory..." />
        ) : students.length === 0 ? (
          <EmptyState
            title={hasActiveFilters ? 'No matching students found' : 'No students registered yet'}
            description={
              hasActiveFilters
                ? 'No records matched your current search or filter selection.'
                : 'Add your first student to populate the academic directory.'
            }
            actionLabel={hasActiveFilters ? 'Clear Filters' : 'Add First Student'}
            onAction={hasActiveFilters ? handleClearFilters : () => navigate('/students/add')}
          />
        ) : (
          <>
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Student Name</th>
                    <th>Register Number</th>
                    <th>Phone</th>
                    <th>Department</th>
                    <th>Year</th>
                    <th style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((student) => (
                    <tr key={student._id}>
                      <td>
                        <div className="student-cell">
                          <StudentAvatar name={student.name} department={student.department} />
                          <div>
                            <button
                              type="button"
                              onClick={() => navigate(`/students/${student._id}`)}
                              style={{
                                border: 'none',
                                background: 'transparent',
                                padding: 0,
                                fontWeight: 600,
                                color: '#0f172a',
                                fontSize: '0.9rem',
                                textAlign: 'left',
                              }}
                            >
                              {student.name}
                            </button>
                            <div style={{ fontSize: '0.78rem', color: '#64748b' }}>{student.email}</div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className="reg-badge">{student.registerNumber}</span>
                      </td>
                      <td style={{ whiteSpace: 'nowrap', color: '#334155', fontWeight: 500 }}>
                        {student.phone}
                      </td>
                      <td>
                        <DepartmentBadge department={student.department} />
                      </td>
                      <td>
                        <YearBadge year={student.year} />
                      </td>
                      <td>
                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 6 }}>
                          <button
                            type="button"
                            className="action-icon-btn"
                            title="View Details"
                            onClick={() => navigate(`/students/${student._id}`)}
                          >
                            <Eye size={15} />
                          </button>
                          <button
                            type="button"
                            className="action-icon-btn"
                            title="Edit Student"
                            onClick={() => navigate(`/students/${student._id}/edit`)}
                          >
                            <Pencil size={15} />
                          </button>
                          <button
                            type="button"
                            className="action-icon-btn danger"
                            title="Delete Student"
                            onClick={() => setDeleteTarget(student)}
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="pagination-bar">
              <div style={{ fontSize: '0.84rem', color: '#64748b' }}>
                Showing page <strong>{pagination.page}</strong> of{' '}
                <strong>{pagination.totalPages}</strong> ({pagination.total} students)
              </div>

              <div className="pagination-buttons">
                <button
                  type="button"
                  className="page-btn"
                  disabled={pagination.page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  aria-label="Previous page"
                >
                  <ChevronLeft size={16} />
                </button>

                {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map((pageNum) => (
                  <button
                    key={pageNum}
                    type="button"
                    className={`page-btn ${pageNum === pagination.page ? 'active' : ''}`}
                    onClick={() => setPage(pageNum)}
                  >
                    {pageNum}
                  </button>
                ))}

                <button
                  type="button"
                  className="page-btn"
                  disabled={pagination.page >= pagination.totalPages}
                  onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
                  aria-label="Next page"
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Delete Student Record"
        message={
          deleteTarget
            ? `Are you sure you want to permanently remove ${deleteTarget.name} (${deleteTarget.registerNumber})? Dashboard statistics will update automatically.`
            : ''
        }
        confirmLabel="Delete Student"
        variant="danger"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
