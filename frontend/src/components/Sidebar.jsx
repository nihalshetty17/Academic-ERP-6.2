import { NavLink } from 'react-router-dom';

const studentLinks = [
  { to: '/student/dashboard', label: 'Dashboard', icon: '🏠' },
  { to: '/student/fees', label: 'My Fee Details', icon: '🧾' },
];

const adminLinks = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: '🏠' },
  { to: '/admin/students', label: 'Students', icon: '🎓' },
  { to: '/admin/fees', label: 'All Fees', icon: '🧾' },
  { to: '/admin/domain-fees', label: 'Domain Fees', icon: '🏫' },
  { to: '/admin/fees/new', label: 'Add Student Fee', icon: '➕' },
];

// Left menu. Shows different links for ADMIN and STUDENT.
function Sidebar({ role, open, onClose }) {
  const links = role === 'ADMIN' ? adminLinks : studentLinks;

  return (
    <aside className={'sidebar' + (open ? ' sidebar-open' : '')}>
      <div className="sidebar-brand">
        <span className="brand-logo">🎓</span>
        <div>
          <div className="brand-title">Academic ERP</div>
          <div className="brand-subtitle">Fee Details</div>
        </div>
      </div>

      <nav className="sidebar-nav">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            onClick={onClose}
            end
            className={({ isActive }) => 'sidebar-link' + (isActive ? ' active' : '')}
          >
            <span className="sidebar-icon">{link.icon}</span>
            {link.label}
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">{role === 'ADMIN' ? 'Accounts department' : 'Student portal'}</div>
    </aside>
  );
}

export default Sidebar;
