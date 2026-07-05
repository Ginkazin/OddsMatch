import { NavLink } from 'react-router-dom';
import {
  Menu,
  LayoutDashboard,
  Search,
  Repeat,
  Trophy,
  Calculator,
  Send,
  LogOut,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

const PRINCIPAL_LINKS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, exact: true },
  { to: '/dashboard/buscador', label: 'Buscador de Odds', icon: Search, badge: 'Ao vivo' },
  { to: '/dashboard/arbitragem', label: 'Arbitragem', icon: Repeat, badge: 'Ao vivo' },
];

const FERRAMENTAS_LINKS = [
  { to: '/dashboard/ranking', label: 'Ranking de Casas', icon: Trophy, badge: 'Em breve', disabled: true },
  { to: '/dashboard/calculadora', label: 'Calculadora', icon: Calculator },
];

const COMUNIDADE_LINKS = [
  { to: '/dashboard/telegram', label: 'Canal Telegram', icon: Send, badge: 'Em breve', disabled: true },
];

function initials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('');
}

function NavGroup({ title, links, collapsed }) {
  return (
    <>
      {!collapsed && <div className="sidebar-section-label">{title}</div>}
      <nav className="sidebar-nav">
        {links.map(({ to, label, icon: Icon, badge, exact, disabled }) =>
          disabled ? (
            <span
              key={to}
              className="sidebar-link"
              style={{ opacity: 0.45, cursor: 'not-allowed' }}
              title={collapsed ? label : undefined}
            >
              <Icon size={17} />
              {!collapsed && label}
              {!collapsed && badge && <span className="sidebar-link-badge">{badge}</span>}
            </span>
          ) : (
            <NavLink
              key={to}
              to={to}
              end={exact}
              className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}
              title={collapsed ? label : undefined}
            >
              <Icon size={17} />
              {!collapsed && label}
              {!collapsed && badge && <span className="sidebar-link-badge">{badge}</span>}
            </NavLink>
          )
        )}
      </nav>
    </>
  );
}

export default function Sidebar({ collapsed = false, onToggle }) {
  const { user, logout } = useAuth();

  return (
    <aside className={`sidebar${collapsed ? ' collapsed' : ''}`}>
      <div className="sidebar-brand">
        <button
          className="sidebar-toggle"
          onClick={onToggle}
          aria-label={collapsed ? 'Expandir menu' : 'Recolher menu'}
          title={collapsed ? 'Expandir menu' : 'Recolher menu'}
        >
          <Menu size={20} />
        </button>
        {!collapsed && (
          <div className="sidebar-brand-text">
            FreeBet<span>PRO</span>
          </div>
        )}
      </div>

      <NavGroup title="Principal" links={PRINCIPAL_LINKS} collapsed={collapsed} />
      <NavGroup title="Ferramentas" links={FERRAMENTAS_LINKS} collapsed={collapsed} />
      <NavGroup title="Comunidade" links={COMUNIDADE_LINKS} collapsed={collapsed} />

      <div className="sidebar-footer">
        <div className="sidebar-user">
          <div className="sidebar-avatar">{initials(user?.name) || 'U'}</div>
          {!collapsed && (
            <div style={{ minWidth: 0 }}>
              <div className="sidebar-user-name">{user?.name ?? 'Usuário'}</div>
              <div className="sidebar-user-email">{user?.email ?? ''}</div>
            </div>
          )}
        </div>
        <button className="sidebar-logout" onClick={logout} title={collapsed ? 'Sair' : undefined}>
          <LogOut size={16} />
          {!collapsed && 'Sair'}
        </button>
      </div>
    </aside>
  );
}
