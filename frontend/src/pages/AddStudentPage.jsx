import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { studentsAPI } from '../services/api';
import { useToast } from '../context/ToastContext';
import StudentForm from '../components/StudentForm';

export default function AddStudentPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [submitting, setSubmitting] = useState(false);

  const handleCreate = async (payload) => {
    setSubmitting(true);
    try {
      const res = await studentsAPI.create(payload);
      showToast(`${res.data.student.name} added successfully!`, 'success');
      navigate('/students');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to add student', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Add New Student</h1>
          <p className="page-subtitle">
            Register a student into the academic database with a unique register number.
          </p>
        </div>
      </div>

      <StudentForm
        onSubmit={handleCreate}
        onCancel={() => navigate('/students')}
        submitLabel="Add Student"
        submitting={submitting}
      />
    </div>
  );
}
