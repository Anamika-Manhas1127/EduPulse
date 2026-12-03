import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Pencil,
  Trash2,
  Mail,
  Phone,
  Building2,
  Hash,
  GraduationCap,
  Calendar,
  Clock,
} from 'lucide-react';
import { studentsAPI } from '../services/api';
import { useToast } from '../context/ToastContext';
import { DepartmentBadge, StudentAvatar, YearBadge } from '../components/Badges';
import ConfirmModal from '../components/ConfirmModal';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';
import { formatDate } from '../utils/constants';

export default function StudentDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadStudent() {
      try {
        const res = await studentsAPI.getById(id);
        if (active) setStudent(res.data?.student || null);
      } catch (err) {
        if (active) {
          showToast(err.response?.data?.message || 'Unable to load student profile', 'error');
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    loadStudent();
    return () => {
      active = false;
    };
  }, [id, showToast]);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await studentsAPI.remove(id);
      showToast(`${student.name} has been deleted.`, 'success');
      navigate('/students', { replace: true });
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to delete student', 'error');
      setDeleting(false);
    }
  };

  if (loading) {
    return <Loader message="Loading student profile..." />;
  }

  if (!student) {
    return (
      <div className="card">
        <EmptyState
          title="Student not found"
          description="We could not locate a student record with this identifier."
          actionLabel="Back to All Students"
          onAction={() => navigate('/students')}
        />
      </div>
    );
  }

  const infoItems = [
    { label: 'Register Number', value: student.registerNumber, icon: Hash },
    { label: 'Email Address', value: student.email, icon: Mail },
    { label: 'Phone Number', value: student.phone, icon: Phone },
    { label: 'Department', value: student.department, icon: Building2 },
    { label: 'Year of Study', value: student.year, icon: GraduationCap },
    { label: 'Registered On', value: formatDate(student.createdAt), icon: Calendar },
  ];

  return (
    <div>
      {/* Breadcrumb & Actions */}
      <div className="page-header">
        <div>
          <Link
            to="/students"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              fontSize: '0.84rem',
              fontWeight: 600,
              color: '#4f46e5',
              marginBottom: 8,
            }}
          >
            <ArrowLeft size={15} />
            Back to All Students
          </Link>
          <h1 className="page-title">Student Profile</h1>
        </div>

        <div style={{ display: 'flex', gap: 10 }}>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => navigate(`/students/${student._id}/edit`)}
          >
            <Pencil size={16} />
            Edit Student
          </button>
          <button type="button" className="btn btn-danger" onClick={() => setDeleteOpen(true)}>
            <Trash2 size={16} />
            Delete
          </button>
        </div>
      </div>

      {/* Hero Profile Banner */}
      <div className="card" style={{ overflow: 'hidden', marginBottom: 22 }}>
        <div
          style={{
            height: 100,
            background: 'linear-gradient(120deg, #0f172a 0%, #312e81 55%, #4f46e5 100%)',
          }}
        />
        <div className="card-body" style={{ paddingTop: 0 }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'flex-end',
              justifyContent: 'space-between',
              gap: 16,
              flexWrap: 'wrap',
              marginTop: -36,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 18, flexWrap: 'wrap' }}>
              <div style={{ border: '4px solid #ffffff', borderRadius: 20, background: '#ffffff' }}>
                <StudentAvatar name={student.name} department={student.department} size={76} />
              </div>
              <div style={{ paddingTop: 34 }}>
                <h2 style={{ fontSize: '1.45rem', fontWeight: 800, color: '#0f172a' }}>
                  {student.name}
                </h2>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginTop: 6 }}>
                  <span className="reg-badge">{student.registerNumber}</span>
                  <DepartmentBadge department={student.department} />
                  <YearBadge year={student.year} />
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.8rem', color: '#64748b' }}>
              <Clock size={14} />
              <span>Last updated: {formatDate(student.updatedAt)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Structured Information Grid */}
      <div className="card">
        <div className="card-header">
          <div>
            <h3 className="card-title">Academic &amp; Contact Information</h3>
            <p className="card-subtitle">Verified student record details</p>
          </div>
        </div>
        <div className="card-body">
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
              gap: 18,
            }}
          >
            {infoItems.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  style={{
                    padding: 16,
                    borderRadius: 12,
                    background: '#f8fafc',
                    border: '1px solid #e2e8f0',
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: 12,
                  }}
                >
                  <div
                    style={{
                      width: 38,
                      height: 38,
                      borderRadius: 10,
                      background: '#eef2ff',
                      color: '#4f46e5',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <Icon size={18} />
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: '0.76rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase' }}>
                      {item.label}
                    </div>
                    <div
                      style={{
                        fontSize: '0.95rem',
                        fontWeight: 700,
                        color: '#0f172a',
                        marginTop: 3,
                        wordBreak: 'break-word',
                      }}
                    >
                      {item.value}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <ConfirmModal
        isOpen={deleteOpen}
        title="Delete Student Profile"
        message={`Are you sure you want to permanently remove ${student.name} (${student.registerNumber})?`}
        confirmLabel="Delete Student"
        variant="danger"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteOpen(false)}
      />
    </div>
  );
}
