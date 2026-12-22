import { getUserInitials } from '../../utils/dateUtils.js';

function Header({ user, onMenuToggle, onLogout }) {
  const displayName = user?.name || user?.email || `User #${user?.id || ''}`;
  const initials = getUserInitials(user?.name || user?.email);

  return (
    <header className="header">
      <div className="header-left">
        <button
          type="button"
          className="header-menu-btn"
          onClick={onMenuToggle}
          aria-label="Open navigation menu"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <line x1="3" y1="6" x2="21" y2="6" />
            <line x1="3" y1="12" x2="21" y2="12" />
            <line x1="3" y1="18" x2="21" y2="18" />
          </svg>
        </button>

        <div className="header-brand-mobile">
          <div className="auth-logo auth-logo-sm" aria-hidden="true">
            G
          </div>
          <span className="header-brand-text">GlucoTrack</span>
        </div>

        <div className="header-welcome">
          <p className="header-welcome-title">Welcome back, {displayName}</p>
          <p className="header-welcome-sub">Monitor your daily blood glucose trends</p>
        </div>
      </div>

      <div className="header-right">
        <div className="header-profile" title={user?.email || displayName}>
          <div className="header-avatar" aria-hidden="true">
            {initials}
          </div>
          <div className="header-profile-info">
            <span className="header-profile-name">{displayName}</span>
            {user?.email ? (
              <span className="header-profile-email">{user.email}</span>
            ) : null}
          </div>
        </div>

        <button
          type="button"
          className="btn btn-outline btn-sm"
          onClick={onLogout}
        >
          Logout
        </button>
      </div>
    </header>
  );
}

export default Header;
