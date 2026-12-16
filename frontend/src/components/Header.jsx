import { useAuth } from '../context/AuthContext';

const Header = ({ title, onToggleSidebar }) => {
  const { user, isAdmin } = useAuth();

  return (
    <header className="top-header">
      <div className="header-left">
        <button
          type="button"
          className="menu-toggle-btn"
          onClick={onToggleSidebar}
          aria-label="Toggle navigation menu"
        >
          &#9776;
        </button>
        <h1 className="header-title">{title}</h1>
      </div>

      <div className="header-user">
        <div className="user-info">
          <div className="user-email">{user?.email}</div>
        </div>
        <span className={`role-badge ${isAdmin ? 'role-badge-admin' : 'role-badge-student'}`}>
          {isAdmin ? 'Admin' : 'Student'}
        </span>
      </div>
    </header>
  );
};

export default Header;
