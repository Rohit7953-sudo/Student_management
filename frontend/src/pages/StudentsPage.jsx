import { useEffect, useState, useCallback } from 'react';
import DashboardLayout from '../components/DashboardLayout';
import FilterBar from '../components/FilterBar';
import StudentTable from '../components/StudentTable';
import StudentFormModal from '../components/StudentFormModal';
import StudentDetailsModal from '../components/StudentDetailsModal';
import DeleteConfirmDialog from '../components/DeleteConfirmDialog';
import Notification from '../components/Notification';
import { useAuth } from '../context/AuthContext';
import {
  getStudents,
  getStudentById,
  createStudent,
  updateStudent,
  deleteStudent,
} from '../services/studentService';

const INITIAL_FILTERS = {
  search: '',
  city: '',
  department: '',
  minMarks: '',
  minAge: '',
  maxAge: '',
  sort: '',
};

const StudentsPage = () => {
  const { isAdmin } = useAuth();

  const [students, setStudents] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [loading, setLoading] = useState(true);
  const [notification, setNotification] = useState({ type: '', message: '' });

  // Add/Edit Modal State
  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // Details Modal State
  const [detailsModalOpen, setDetailsModalOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState('');

  // Delete Confirmation State
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [studentToDelete, setStudentToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const showNotification = (type, message) => {
    setNotification({ type, message });
  };

  const fetchStudents = useCallback(async (activeFilters) => {
    setLoading(true);
    try {
      const response = await getStudents(activeFilters);
      setStudents(response.data || []);
      if (response.stats?.departments) {
        setDepartments(response.stats.departments);
      }
    } catch (err) {
      const message =
        err.response?.data?.message || 'Failed to load student records from the server.';
      showNotification('error', message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchStudents(filters);
    }, 220);

    return () => clearTimeout(timer);
  }, [filters, fetchStudents]);

  const handleFilterChange = (field, value) => {
    setFilters((prev) => ({ ...prev, [field]: value }));
  };

  const handleResetFilters = () => {
    setFilters(INITIAL_FILTERS);
  };

  const handleOpenAddModal = () => {
    setEditingStudent(null);
    setFormModalOpen(true);
  };

  const handleOpenEditModal = (student) => {
    setEditingStudent(student);
    setFormModalOpen(true);
  };

  const handleFormSubmit = async (payload) => {
    setSubmitting(true);
    try {
      if (editingStudent) {
        await updateStudent(editingStudent._id, payload);
        showNotification('success', 'Student record updated successfully.');
      } else {
        await createStudent(payload);
        showNotification('success', 'Student record added successfully.');
      }
      setFormModalOpen(false);
      setEditingStudent(null);
      await fetchStudents(filters);
    } finally {
      setSubmitting(false);
    }
  };

  const handleViewStudent = async (student) => {
    setDetailsModalOpen(true);
    setSelectedStudent(null);
    setDetailsError('');
    setDetailsLoading(true);

    try {
      const response = await getStudentById(student._id);
      setSelectedStudent(response.data);
    } catch (err) {
      setDetailsError(
        err.response?.data?.message || 'Unable to fetch student details.'
      );
    } finally {
      setDetailsLoading(false);
    }
  };

  const handleOpenDeleteDialog = (student) => {
    setStudentToDelete(student);
    setDeleteDialogOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!studentToDelete) return;

    setDeleting(true);
    try {
      await deleteStudent(studentToDelete._id);
      setDeleteDialogOpen(false);
      setStudentToDelete(null);
      showNotification('success', 'Student record deleted successfully.');
      await fetchStudents(filters);
    } catch (err) {
      showNotification(
        'error',
        err.response?.data?.message || 'Failed to delete student record.'
      );
      setDeleteDialogOpen(false);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <DashboardLayout title={isAdmin ? 'Manage Students' : 'Students Directory'}>
      <div className="page-header-row">
        <div>
          <h2 className="page-heading">
            {isAdmin ? 'Students Management' : 'Student Records'}
          </h2>
          <p className="page-subheading">
            Showing {students.length} matching student{students.length === 1 ? '' : 's'}
          </p>
        </div>

        {isAdmin && (
          <button type="button" className="btn btn-primary" onClick={handleOpenAddModal}>
            + Add Student
          </button>
        )}
      </div>

      {!isAdmin && (
        <div className="readonly-banner">
          Read-only view: You can search, filter, sort, and inspect student details.
        </div>
      )}

      <Notification
        type={notification.type}
        message={notification.message}
        onClose={() => setNotification({ type: '', message: '' })}
      />

      <FilterBar
        filters={filters}
        departments={departments}
        onFilterChange={handleFilterChange}
        onReset={handleResetFilters}
        loading={loading}
      />

      <StudentTable
        students={students}
        isAdmin={isAdmin}
        loading={loading}
        onView={handleViewStudent}
        onEdit={handleOpenEditModal}
        onDelete={handleOpenDeleteDialog}
        showActions={true}
      />

      {isAdmin && (
        <>
          <StudentFormModal
            isOpen={formModalOpen}
            student={editingStudent}
            onClose={() => {
              setFormModalOpen(false);
              setEditingStudent(null);
            }}
            onSubmit={handleFormSubmit}
            submitting={submitting}
          />

          <DeleteConfirmDialog
            isOpen={deleteDialogOpen}
            student={studentToDelete}
            deleting={deleting}
            onCancel={() => {
              setDeleteDialogOpen(false);
              setStudentToDelete(null);
            }}
            onConfirm={handleConfirmDelete}
          />
        </>
      )}

      <StudentDetailsModal
        isOpen={detailsModalOpen}
        student={selectedStudent}
        loading={detailsLoading}
        error={detailsError}
        onClose={() => setDetailsModalOpen(false)}
      />
    </DashboardLayout>
  );
};

export default StudentsPage;
