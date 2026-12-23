import React, { useState, useEffect } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Home, Sprout, ShieldCheck, Mail, ArrowUp } from 'lucide-react';

export const FloatingDock: React.FC = () => {
  const [visible, setVisible] = useState(false);
  const location = useLocation();


  useEffect(() => {
    const handleScroll = () => {
      // Show dock when user scrolls past 280px
      if (window.scrollY > 280) {
        setVisible(true);
      } else {
        setVisible(false);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Don't show dock inside admin panel
  if (location.pathname.startsWith('/admin')) {
    return null;
  }

  return (
    <aside
      aria-label="Quick Navigation Dock"
      className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-40 transition-all duration-500 ease-out pointer-events-auto ${
        visible
          ? 'opacity-100 translate-y-0 scale-100'
          : 'opacity-0 translate-y-10 scale-95 pointer-events-none'
      }`}
    >
      <div className="flex items-center gap-1 p-1.5 rounded-full bg-forest-950/85 text-cream-100 border border-white/25 shadow-elevated backdrop-blur-xl">
        {/* Brand/Home shortcut */}
        <NavLink
          to="/"
          className={({ isActive }) =>
            `flex items-center gap-2 px-3.5 py-2 rounded-full text-xs font-semibold tracking-wide transition-all ${
              isActive
                ? 'bg-cream-100 text-forest-950 font-bold shadow-xs'
                : 'text-cream-200/80 hover:text-white hover:bg-white/10'
            }`
          }
          title="Fieldbitez Home"
        >
          <Home className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Home</span>
        </NavLink>

        {/* Catalogue */}
        <NavLink
          to="/products"
          className={({ isActive }) =>
            `flex items-center gap-2 px-3.5 py-2 rounded-full text-xs font-semibold tracking-wide transition-all ${
              isActive
                ? 'bg-cream-100 text-forest-950 font-bold shadow-xs'
                : 'text-cream-200/80 hover:text-white hover:bg-white/10'
            }`
          }
          title="Browse Harvests"
        >
          <Sprout className="w-3.5 h-3.5 text-emerald-400" />
          <span>Harvests</span>
        </NavLink>

        {/* About Standards */}
        <NavLink
          to="/about"
          className={({ isActive }) =>
            `flex items-center gap-2 px-3.5 py-2 rounded-full text-xs font-semibold tracking-wide transition-all ${
              isActive
                ? 'bg-cream-100 text-forest-950 font-bold shadow-xs'
                : 'text-cream-200/80 hover:text-white hover:bg-white/10'
            }`
          }
          title="Purity Standards"
        >
          <ShieldCheck className="w-3.5 h-3.5 text-botanical-gold" />
          <span className="hidden sm:inline">Standards</span>
        </NavLink>

        {/* Enquire / Samples */}
        <NavLink
          to="/contact"
          className={({ isActive }) =>
            `flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold tracking-wide transition-all ${
              isActive
                ? 'bg-cream-100 text-forest-950 font-bold shadow-xs'
                : 'bg-white/15 text-white hover:bg-white/25 border border-white/20'
            }`
          }
          title="Enquire & Order"
        >
          <Mail className="w-3.5 h-3.5 text-forest-200" />
          <span>Enquire</span>
        </NavLink>

        {/* Mini Scroll-To-Top button */}
        <button
          type="button"
          onClick={scrollToTop}
          className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-cream-200 hover:text-white flex items-center justify-center transition-colors border border-white/10 ml-0.5"
          title="Scroll to top"
          aria-label="Scroll to top of page"
        >
          <ArrowUp className="w-3.5 h-3.5" />
        </button>
      </div>
    </aside>
  );
};
