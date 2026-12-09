import { PERSONNEL_NAV, ADMIN_NAV, type Role, type Screen } from './nav';

export default function MobileTabBar({
  role,
  screen,
  onNavigate,
}: {
  role: Role;
  screen: Screen;
  onNavigate: (s: Screen) => void;
}) {
  const items = role === 'personnel' ? PERSONNEL_NAV : ADMIN_NAV;

  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 flex border-t border-black/[0.06] bg-white/90 backdrop-blur-md md:hidden">
      {items.map(({ key, label, icon: Icon }) => {
        const active = screen === key;
        return (
          <button
            key={key}
            onClick={() => onNavigate(key)}
            className={`flex flex-1 flex-col items-center gap-1 py-2.5 text-[10px] font-medium ${
              active ? 'text-brand-600' : 'text-ink-faint'
            }`}
          >
            <Icon className="h-5 w-5" />
            {label}
          </button>
        );
      })}
    </nav>
  );
}
