import { useState, useEffect } from 'react';
import Notification from './Notification';

const INITIAL_FORM = {
  name: '',
  email: '',
  age: '',
  marks: '',
  city: '',
  department: '',
};

const StudentFormModal = ({ isOpen, student, onClose, onSubmit, submitting }) => {
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [error, setError] = useState('');

  const isEditMode = Boolean(student);

  useEffect(() => {
    if (student) {
      setFormData({
        name: student.name ?? '',
        email: student.email ?? '',
        age: student.age ?? '',
        marks: student.marks ?? '',
        city: student.city ?? '',
        department: student.department ?? '',
      });
    } else {
      setFormData(INITIAL_FORM);
    }
    setError('');
  }, [student, isOpen]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const { name, email, age, marks, city, department } = formData;
    if (
      !name.trim() ||
      !email.trim() ||
      age === '' ||
      marks === '' ||
      !city.trim() ||
      !department.trim()
    ) {
      setError('All fields are required.');
      return;
    }

    const parsedAge = Number(age);
    const parsedMarks = Number(marks);

    if (Number.isNaN(parsedAge) || parsedAge < 1 || parsedAge > 120) {
      setError('Age must be a valid number between 1 and 120.');
      return;
    }

    if (Number.isNaN(parsedMarks) || parsedMarks < 0) {
      setError('Marks must be a valid non-negative number.');
      return;
    }

    try {
      await onSubmit({
        name: name.trim(),
        email: email.trim(),
        age: parsedAge,
        marks: parsedMarks,
        city: city.trim(),
        department: department.trim(),
      });
    } catch (err) {
      const apiMsg = err.response?.data?.message || 'Unable to save student record.';
      setError(apiMsg);
    }
  };

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true" aria-labelledby="student-form-title">
      <div className="modal-box">
        <div className="modal-header">
          <h2 id="student-form-title">
            {isEditMode ? 'Edit Student Record' : 'Add New Student'}
          </h2>
          <button
            type="button"
            className="modal-close"
            onClick={onClose}
            aria-label="Close modal"
            disabled={submitting}
          >
            &times;
          </button>
        </div>

        <form onSubmit={handleFormSubmit} noValidate>
          <div className="modal-body">
            <Notification type="error" message={error} onClose={() => setError('')} />

            <div className="form-grid">
              <div className="form-group form-grid-full">
                <label htmlFor="student-name">Full Name</label>
                <input
                  id="student-name"
                  name="name"
                  type="text"
                  className="form-control"
                  placeholder="Enter student name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group form-grid-full">
                <label htmlFor="student-email">Email Address</label>
                <input
                  id="student-email"
                  name="email"
                  type="email"
                  className="form-control"
                  placeholder="student@college.edu"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="student-age">Age</label>
                <input
                  id="student-age"
                  name="age"
                  type="number"
                  min="1"
                  max="120"
                  className="form-control"
                  placeholder="e.g. 20"
                  value={formData.age}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="student-marks">Marks</label>
                <input
                  id="student-marks"
                  name="marks"
                  type="number"
                  min="0"
                  step="any"
                  className="form-control"
                  placeholder="e.g. 88"
                  value={formData.marks}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="student-city">City</label>
                <input
                  id="student-city"
                  name="city"
                  type="text"
                  className="form-control"
                  placeholder="e.g. Mumbai"
                  value={formData.city}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="student-department">Department</label>
                <input
                  id="student-department"
                  name="department"
                  type="text"
                  className="form-control"
                  placeholder="e.g. Computer Science"
                  value={formData.department}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>
          </div>

          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
              disabled={submitting}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? (
                <>
                  <span className="spinner-sm" />
                  <span>{isEditMode ? 'Updating...' : 'Saving...'}</span>
                </>
              ) : isEditMode ? (
                'Update Student'
              ) : (
                'Add Student'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default StudentFormModal;
