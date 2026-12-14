import { PERSONNEL_NAV, ADMIN_NAV, type Role, type Screen } from './nav';
import { motion } from 'framer-motion';
import { SPRING } from '@/components/motion/tokens';
import Logomark from '@/components/icons/Logomark';

export default function Sidebar({
  role,
  screen,
  onNavigate,
  collapsed,
  onToggleCollapsed,
}: {
  role: Role;
  screen: Screen;
  onNavigate: (s: Screen) => void;
  collapsed: boolean;
  onToggleCollapsed: () => void;
}) {
  const items = role === 'personnel' ? PERSONNEL_NAV : ADMIN_NAV;

  return (
    <aside
      className={`sticky top-0 hidden h-screen flex-none flex-col self-start overflow-y-auto border-r border-black/[0.06] bg-white transition-[width] duration-200 ease-out md:flex ${
        collapsed ? 'w-[76px]' : 'w-64'
      }`}
    >
      <button
        onClick={onToggleCollapsed}
        title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        className={`flex items-center gap-2.5 rounded-[14px] py-6 text-left transition-colors duration-150 hover:bg-black/[0.03] ${
          collapsed ? 'mx-2 justify-center px-0' : 'px-5'
        }`}
      >
        <Logomark className="h-9 w-9 flex-none" />
        {!collapsed && (
          <div className="min-w-0">
            <p className="whitespace-nowrap font-display text-[15px] font-semibold leading-none text-ink">Welfare Monitor</p>
            <p className="mt-1 whitespace-nowrap text-[11px] text-ink-faint">Academic prototype</p>
          </div>
        )}
      </button>

      <nav className={`mt-2 flex flex-col gap-1 ${collapsed ? 'items-center px-2' : 'px-3'}`}>
        {items.map(({ key, label, icon: Icon }) => {
          const active = screen === key;
          return (
            <button
              key={key}
              onClick={() => onNavigate(key)}
              title={collapsed ? label : undefined}
              className={`relative flex items-center gap-3 rounded-[12px] text-left text-sm font-medium transition-colors duration-150 ${
                collapsed ? 'h-10 w-10 justify-center' : 'px-3.5 py-2.5'
              } ${active ? 'text-brand-600' : 'text-ink-secondary hover:bg-black/[0.03] hover:text-ink'}`}
            >
              {active && <motion.span layoutId="nav-pill" className="absolute inset-0 rounded-[12px] bg-brand-500/10" transition={SPRING} />}
              <Icon className={`h-[18px] w-[18px] flex-none transition-transform duration-200 ${active ? 'scale-110' : ''}`} />
              {!collapsed && <span className="whitespace-nowrap">{label}</span>}
            </button>
          );
        })}
      </nav>

      {!collapsed && (
        <div className="mt-auto px-6 py-5">
          <p className="text-[11px] leading-relaxed text-ink-faint">
            Synthetic data only. Not a clinical or surveillance tool.
          </p>
        </div>
      )}
    </aside>
  );
}
