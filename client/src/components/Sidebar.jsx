const links = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'mouse', label: 'Virtual Mouse' },
  { id: 'history', label: 'Session History' },
  { id: 'settings', label: 'Settings' },
];

function Sidebar({ page, onNavigate }) {
  return (
    <aside className="sidebar">
      <h2>GestureFlow</h2>
      {links.map((link) => (
        <button
          key={link.id}
          className={`nav-btn ${page === link.id ? 'active' : ''}`}
          onClick={() => onNavigate(link.id)}
        >
          {link.label}
        </button>
      ))}
    </aside>
  );
}

export default Sidebar;
