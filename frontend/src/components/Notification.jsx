const Notification = ({ type = 'success', message, onClose }) => {
  if (!message) return null;

  const variantClass = type === 'error' ? 'alert-error' : 'alert-success';

  return (
    <div className={`alert ${variantClass}`} role="alert">
      <span>{message}</span>
      {onClose && (
        <button
          type="button"
          className="alert-close"
          onClick={onClose}
          aria-label="Close notification"
        >
          &times;
        </button>
      )}
    </div>
  );
};

export default Notification;
