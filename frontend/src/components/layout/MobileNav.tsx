import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { LayoutDashboard, TrendingUp, Briefcase, BarChart2, Globe2 } from 'lucide-react';

const NAV = [
  { icon: LayoutDashboard, label: 'Home',    path: '/dashboard' },
  { icon: BarChart2,       label: 'Markets', path: '/markets' },
  { icon: TrendingUp,      label: 'Trade',   path: '/trade' },
  { icon: Briefcase,       label: 'Portfolio', path: '/portfolio' },
  { icon: Globe2,          label: 'Intel',   path: '/intelligence' },
];

export const MobileNav: React.FC = () => {
  const navigate = useNavigate();
  const { pathname } = useLocation();

  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-white border-t border-[#e2e2d0] flex items-stretch">
      {NAV.map(({ icon: Icon, label, path }) => {
        const active = pathname.startsWith(path);
        return (
          <button key={path} onClick={() => navigate(path)}
            className={`flex-1 flex flex-col items-center justify-center py-2 gap-0.5 transition-colors relative ${active ? 'text-[#1a1a0e]' : 'text-[#9a9a70]'}`}>
            <Icon size={19} strokeWidth={active ? 2.5 : 1.8} />
            <span className={`text-[10px] ${active ? 'font-bold' : 'font-medium'}`}>{label}</span>
            {active && <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-5 h-0.5 bg-[#1a1a0e] rounded-full" />}
          </button>
        );
      })}
    </nav>
  );
};
