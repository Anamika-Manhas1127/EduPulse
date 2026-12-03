import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { studentsAPI } from '../services/api';
import { useToast } from '../context/ToastContext';
import StudentForm from '../components/StudentForm';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';

export default function EditStudentPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadStudent() {
      try {
        const res = await studentsAPI.getById(id);
        if (active) setStudent(res.data?.student || null);
      } catch (err) {
        if (active) {
          showToast(err.response?.data?.message || 'Student not found', 'error');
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

  const handleUpdate = async (payload) => {
    setSubmitting(true);
    try {
      await studentsAPI.update(id, payload);
      showToast('Student record updated successfully!', 'success');
      navigate(`/students/${id}`);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update student', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <Loader message="Loading student details..." />;
  }

  if (!student) {
    return (
      <div className="card">
        <EmptyState
          title="Student record not found"
          description="This student may have been deleted or the ID is invalid."
          actionLabel="Back to All Students"
          onAction={() => navigate('/students')}
        />
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Edit Student</h1>
          <p className="page-subtitle">
            Updating academic record for <strong>{student.name}</strong> ({student.registerNumber})
          </p>
        </div>
      </div>

      <StudentForm
        initialValues={student}
        onSubmit={handleUpdate}
        onCancel={() => navigate(`/students/${id}`)}
        submitLabel="Save Changes"
        submitting={submitting}
      />
    </div>
  );
}
