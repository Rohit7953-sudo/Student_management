import Notification from './Notification';

const StudentDetailsModal = ({ isOpen, student, loading, error, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true" aria-labelledby="student-details-title">
      <div className="modal-box">
        <div className="modal-header">
          <h2 id="student-details-title">Student Details</h2>
          <button
            type="button"
            className="modal-close"
            onClick={onClose}
            aria-label="Close details modal"
          >
            &times;
          </button>
        </div>

        <div className="modal-body">
          {loading ? (
            <div className="inline-loader">
              <div className="spinner" aria-label="Loading student details" />
              <p>Fetching student details...</p>
            </div>
          ) : error ? (
            <Notification type="error" message={error} />
          ) : student ? (
            <div className="detail-list">
              <div className="detail-item">
                <div className="detail-label">Name</div>
                <div className="detail-value">{student.name}</div>
              </div>
              <div className="detail-item">
                <div className="detail-label">Email</div>
                <div className="detail-value">{student.email}</div>
              </div>
              <div className="detail-item">
                <div className="detail-label">Age</div>
                <div className="detail-value">{student.age}</div>
              </div>
              <div className="detail-item">
                <div className="detail-label">Marks</div>
                <div className="detail-value">{student.marks}</div>
              </div>
              <div className="detail-item">
                <div className="detail-label">City</div>
                <div className="detail-value">{student.city}</div>
              </div>
              <div className="detail-item">
                <div className="detail-label">Department</div>
                <div className="detail-value">{student.department}</div>
              </div>
            </div>
          ) : null}
        </div>

        <div className="modal-footer">
          <button type="button" className="btn btn-primary" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default StudentDetailsModal;
