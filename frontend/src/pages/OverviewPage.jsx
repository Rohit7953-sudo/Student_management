import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../components/DashboardLayout';
import StudentTable from '../components/StudentTable';
import StudentDetailsModal from '../components/StudentDetailsModal';
import Notification from '../components/Notification';
import { useAuth } from '../context/AuthContext';
import { getStudents, getStudentById } from '../services/studentService';

const OverviewPage = () => {
  const { isAdmin } = useAuth();
  const [students, setStudents] = useState([]);
  const [stats, setStats] = useState({
    totalStudents: 0,
    totalDepartments: 0,
    averageMarks: 0,
    highestMarks: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [detailsModalOpen, setDetailsModalOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState('');

  const loadOverview = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await getStudents();
      setStudents(response.data || []);
      if (response.stats) {
        setStats(response.stats);
      }
    } catch (err) {
      setError(
        err.response?.data?.message || 'Failed to load dashboard statistics from the server.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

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
        err.response?.data?.message || 'Failed to load individual student details.'
      );
    } finally {
      setDetailsLoading(false);
    }
  };

  const studentsRoute = isAdmin ? '/admin/students' : '/student/students';

  return (
    <DashboardLayout title={isAdmin ? 'Admin Dashboard' : 'Student Dashboard'}>
      <div className="page-header-row">
        <div>
          <h2 className="page-heading">Dashboard Overview</h2>
          <p className="page-subheading">
            {isAdmin
              ? 'Live summary metrics and recent student records from MongoDB.'
              : 'Read-only overview of student academic records and department statistics.'}
          </p>
        </div>

        <Link to={studentsRoute} className="btn btn-primary">
          {isAdmin ? 'Manage Students' : 'View All Students'}
        </Link>
      </div>

      {!isAdmin && (
        <div className="readonly-banner">
          You are signed in with a Student account (read-only access).
        </div>
      )}

      <Notification type="error" message={error} onClose={() => setError('')} />

      <div className="stats-grid">
        <div className="stat-card">
          <span className="stat-label">Total Students</span>
          <span className="stat-value">{loading ? '...' : stats.totalStudents}</span>
          <span className="stat-hint">Registered student records</span>
        </div>

        <div className="stat-card">
          <span className="stat-label">Total Departments</span>
          <span className="stat-value">{loading ? '...' : stats.totalDepartments}</span>
          <span className="stat-hint">Active academic departments</span>
        </div>

        <div className="stat-card">
          <span className="stat-label">Average Marks</span>
          <span className="stat-value">{loading ? '...' : stats.averageMarks}</span>
          <span className="stat-hint">Mean score across students</span>
        </div>

        {isAdmin && (
          <div className="stat-card">
            <span className="stat-label">Highest Marks</span>
            <span className="stat-value">{loading ? '...' : stats.highestMarks}</span>
            <span className="stat-hint">Top recorded student score</span>
          </div>
        )}
      </div>

      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Recent Student Records</h3>
          <Link to={studentsRoute} style={{ fontSize: '0.875rem', fontWeight: 600 }}>
            View full list &rarr;
          </Link>
        </div>
      </div>

      <div style={{ marginTop: '-1px' }}>
        <StudentTable
          students={students.slice(0, 5)}
          isAdmin={false}
          loading={loading}
          onView={handleViewStudent}
          showActions={true}
        />
      </div>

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

export default OverviewPage;
