const StudentTable = ({
  students,
  isAdmin,
  loading,
  onView,
  onEdit,
  onDelete,
  showActions = true,
}) => {
  if (loading) {
    return (
      <div className="card">
        <div className="inline-loader">
          <div className="spinner" aria-label="Loading students" />
          <p>Loading student records...</p>
        </div>
      </div>
    );
  }

  if (!students || students.length === 0) {
    return (
      <div className="card">
        <div className="empty-state">
          <h3>No Student Records Found</h3>
          <p>Try adjusting your search or filter criteria, or add a new student record.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="card">
      <div className="table-responsive">
        <table className="data-table">
          <thead>
            <tr>
              <th>S.No</th>
              <th>Name</th>
              <th>Email</th>
              <th>Age</th>
              <th>Marks</th>
              <th>City</th>
              <th>Department</th>
              {showActions && <th>Actions</th>}
            </tr>
          </thead>
          <tbody>
            {students.map((student, index) => (
              <tr key={student._id}>
                <td>{index + 1}</td>
                <td>{student.name}</td>
                <td>{student.email}</td>
                <td>{student.age}</td>
                <td className="marks-value">{student.marks}</td>
                <td>{student.city}</td>
                <td>
                  <span className="dept-pill">{student.department}</span>
                </td>
                {showActions && (
                  <td>
                    <div className="table-actions">
                      <button
                        type="button"
                        className="btn btn-icon btn-view"
                        onClick={() => onView?.(student)}
                      >
                        View
                      </button>
                      {isAdmin && (
                        <>
                          <button
                            type="button"
                            className="btn btn-icon btn-edit"
                            onClick={() => onEdit?.(student)}
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            className="btn btn-icon btn-delete"
                            onClick={() => onDelete?.(student)}
                          >
                            Delete
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default StudentTable;
