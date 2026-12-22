const base = { width: 22, height: 22, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, 'aria-hidden': true } as const;
export const HeartIcon = ({ filled = false, size = 22 }: { filled?: boolean; size?: number }) => (
  <svg {...base} width={size} height={size} fill={filled ? 'currentColor' : 'none'}><path d="M12 20s-8-5-8-11a4.5 4.5 0 0 1 8-2.5A4.5 4.5 0 0 1 20 9c0 6-8 11-8 11z" /></svg>
);
export const BagIcon = () => (<svg {...base}><path d="M5 8h14l-1 12H6zM9 8V6a3 3 0 0 1 6 0v2" /></svg>);
export const SearchIcon = () => (<svg {...base}><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></svg>);
export const MenuIcon = () => (<svg {...base}><path d="M3 6h18M3 12h18M3 18h18" /></svg>);
export const HomeIcon = () => (<svg {...base}><path d="M4 11l8-7 8 7v9H4z" /></svg>);
export const GridIcon = () => (<svg {...base}><rect x="4" y="4" width="7" height="7" /><rect x="13" y="4" width="7" height="7" /><rect x="4" y="13" width="7" height="7" /><rect x="13" y="13" width="7" height="7" /></svg>);
export const LockIcon = () => (<svg {...base} width={34} height={34} strokeWidth={1.5}><rect x="4" y="10" width="16" height="10" rx="1" /><path d="M8 10V7a4 4 0 0 1 8 0v3" /></svg>);
export const TruckIcon = () => (<svg {...base} width={34} height={34} strokeWidth={1.5}><path d="M3 7h11v9H3zM14 10h4l3 3v3h-7z" /><circle cx="7" cy="18" r="1.5" /><circle cx="17" cy="18" r="1.5" /></svg>);
export const ReturnIcon = () => (<svg {...base} width={34} height={34} strokeWidth={1.5}><path d="M4 12a8 8 0 1 1 3 6.2M4 19v-5h5" /></svg>);
export const SupportIcon = () => (<svg {...base} width={34} height={34} strokeWidth={1.5}><path d="M4 13v-1a8 8 0 0 1 16 0v1M4 13h3v5H4zM17 13h3v5h-3z" /></svg>);
export const UserIcon = ({ size = 22 }: { size?: number }) => (
  <svg {...base} width={size} height={size}><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>
);
