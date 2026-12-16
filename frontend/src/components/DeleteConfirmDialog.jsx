const DeleteConfirmDialog = ({ isOpen, student, deleting, onCancel, onConfirm }) => {
  if (!isOpen || !student) return null;

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true" aria-labelledby="delete-dialog-title">
      <div className="modal-box modal-box-sm">
        <div className="modal-header">
          <h2 id="delete-dialog-title">Delete Student Record</h2>
          <button
            type="button"
            className="modal-close"
            onClick={onCancel}
            aria-label="Close confirmation dialog"
            disabled={deleting}
          >
            &times;
          </button>
        </div>

        <div className="modal-body">
          <p>
            Are you sure you want to delete <strong>{student.name}</strong> ({student.email})?
          </p>
          <p className="page-subheading" style={{ marginTop: '8px' }}>
            This action will permanently remove the record from MongoDB.
          </p>
        </div>

        <div className="modal-footer">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onCancel}
            disabled={deleting}
          >
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-danger"
            onClick={onConfirm}
            disabled={deleting}
          >
            {deleting ? (
              <>
                <span className="spinner-sm" />
                <span>Deleting...</span>
              </>
            ) : (
              'Delete'
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default DeleteConfirmDialog;
