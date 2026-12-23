import React, { useState, useEffect } from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import { Sprout, Menu, X, AlertCircle, Wrench, Search } from 'lucide-react';
import { useSiteSettings } from '../context/SettingsContext';

export const Header: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const { settings } = useSiteSettings();
  const location = useLocation();
  const isHome = location.pathname === '/';

  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY;
      setIsScrolled(scrollY > 50);

      const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (totalHeight > 0) {
        const progress = Math.min(100, Math.max(0, (scrollY / totalHeight) * 100));
        setScrollProgress(progress);
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Purposeful navigation links with unique, working destinations
  const leftLinks = [
    { name: 'Products', path: '/products' },
    { name: 'Our Story', path: '/about' },
  ];

  const rightLinks = [
    { name: 'Enquiries', path: '/contact' },
  ];

  // Header styling: On homepage when at top, transparent deep teal with crisp white text.
  // When scrolled OR on any other page, sleek frosted cream header.
  const isTransparent = isHome && !isScrolled;

  return (
    <header
      className={`transition-all duration-300 ${
        isHome
          ? isScrolled
            ? 'fixed top-0 left-0 right-0 z-40 bg-cream-50/95 text-forest-950 backdrop-blur-xl border-b border-forest-900/10 shadow-xs'
            : 'absolute top-0 left-0 right-0 z-30 bg-transparent text-white border-transparent'
          : 'sticky top-0 z-40 bg-cream-50/90 text-forest-950 backdrop-blur-xl border-b border-forest-900/10 shadow-xs'
      }`}
    >
      {/* Store Status / Maintenance Banner */}
      {settings.store_status === 'maintenance' && (
        <div className="bg-gradient-to-r from-amber-900 via-amber-800 to-amber-900 text-cream-50 px-4 py-2.5 text-xs md:text-sm font-medium flex items-center justify-center gap-2 text-center shadow-inner">
          <Wrench className="w-4 h-4 shrink-0 text-amber-200 animate-pulse" />
          <span>{settings.maintenance_notice || 'Site is currently in maintenance mode. Some features may be temporarily unavailable.'}</span>
        </div>
      )}
      {settings.store_status === 'closed' && (
        <div className="bg-forest-950 text-cream-100 px-4 py-2 text-xs font-medium flex items-center justify-center gap-2 text-center shadow-inner">
          <AlertCircle className="w-3.5 h-3.5 shrink-0 text-amber-300" />
          <span>Orders & sample enquiries are temporarily closed. Browse our catalogue or check back soon.</span>
        </div>
      )}

      {/* Announcement Banner */}
      {settings.announcement_banner_enabled && settings.announcement_banner_text && settings.store_status === 'open' && (
        <div className="bg-gradient-to-r from-forest-950 via-forest-900 to-forest-950 text-cream-100 px-4 py-2 text-xs font-medium tracking-wide text-center flex items-center justify-center gap-2 border-b border-forest-800/40">
          <span>{settings.announcement_banner_text}</span>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Left Navigation (Desktop) */}
          <nav className="hidden lg:flex items-center gap-6" aria-label="Collections and Products Navigation">
            {leftLinks.map((link, idx) => (
              <NavLink
                key={`${link.name}-${idx}`}
                to={link.path}
                className={({ isActive }) =>
                  `text-xs font-medium tracking-wide transition-colors duration-200 ${
                    isTransparent
                      ? isActive
                        ? 'text-white font-semibold underline underline-offset-4'
                        : 'text-white/80 hover:text-white'
                      : isActive
                      ? 'text-forest-950 font-semibold underline underline-offset-4'
                      : 'text-forest-800/80 hover:text-forest-950'
                  }`
                }
              >
                {link.name}
              </NavLink>
            ))}
          </nav>

          {/* Centered Brand Wordmark in Elegant Serif Typography */}
          <div className="flex items-center justify-center">
            <Link
              to="/"
              className="flex items-center gap-2 group focus:outline-none focus-visible:ring-2 focus-visible:ring-forest-400 rounded-lg p-1 transition-transform duration-200 hover:scale-102"
              aria-label={`${settings.brand_name} Homepage`}
            >
              <Sprout
                className={`w-5 h-5 transition-transform duration-300 group-hover:rotate-12 ${
                  isTransparent ? 'text-emerald-300' : 'text-forest-700'
                }`}
                aria-hidden="true"
              />
              <span
                className={`font-serif text-2xl sm:text-3xl font-normal tracking-tight transition-colors ${
                  isTransparent ? 'text-white' : 'text-forest-950 group-hover:text-forest-800'
                }`}
              >
                {settings.brand_name?.toLowerCase() === 'fieldbitez' ? 'fieldbitez.' : settings.brand_name}
              </span>
              <span className="sr-only">{settings.tagline || 'Botanical Powders'}</span>
            </Link>
          </div>

          {/* Right Navigation & Utility Actions (Desktop) */}
          <div className="hidden lg:flex items-center gap-6">
            <nav className="flex items-center gap-6" aria-label="Company & Enquiry Navigation">
              {rightLinks.map((link) => (
                <NavLink
                  key={link.name}
                  to={link.path}
                  className={({ isActive }) =>
                    `text-xs font-medium tracking-wide transition-colors duration-200 ${
                      isTransparent
                        ? isActive
                          ? 'text-white font-semibold underline underline-offset-4'
                          : 'text-white/80 hover:text-white'
                        : isActive
                        ? 'text-forest-950 font-semibold underline underline-offset-4'
                        : 'text-forest-800/80 hover:text-forest-950'
                    }`
                  }
                >
                  {link.name}
                </NavLink>
              ))}
            </nav>

            {/* Search Action */}
            <Link
              to="/products"
              className={`text-xs font-medium tracking-wide flex items-center gap-1.5 transition-colors ${
                isTransparent ? 'text-white/80 hover:text-white' : 'text-forest-800/80 hover:text-forest-950'
              }`}
              title="Search Botanical Catalogue"
            >
              <Search className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Search</span>
            </Link>

          </div>

          {/* Mobile menu button */}
          <div className="flex lg:hidden">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className={`p-2.5 rounded-xl border transition-colors focus:outline-none focus-visible:ring-2 ${
                isTransparent
                  ? 'text-white border-white/20 hover:bg-white/10 focus-visible:ring-white'
                  : 'text-forest-900 border-forest-900/10 hover:bg-cream-200/70 focus-visible:ring-forest-800'
              }`}
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            >
              {mobileMenuOpen ? (
                <X className="w-6 h-6" aria-hidden="true" />
              ) : (
                <Menu className="w-6 h-6" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu dropdown */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-b border-forest-900/10 bg-forest-950/98 text-cream-100 backdrop-blur-2xl px-5 pt-4 pb-7 space-y-4 animate-in fade-in slide-from-top-4 duration-300 shadow-elevated">
          <nav className="flex flex-col space-y-2" aria-label="Mobile Navigation">
            <NavLink
              to="/products"
              onClick={() => setMobileMenuOpen(false)}
              className="px-4 py-3 rounded-xl text-sm font-semibold tracking-wide text-cream-100 hover:bg-forest-900 transition-colors"
            >
              Products
            </NavLink>
            <NavLink
              to="/about"
              onClick={() => setMobileMenuOpen(false)}
              className="px-4 py-3 rounded-xl text-sm font-semibold tracking-wide text-cream-100 hover:bg-forest-900 transition-colors"
            >
              Our Story
            </NavLink>
            <NavLink
              to="/contact"
              onClick={() => setMobileMenuOpen(false)}
              className="px-4 py-3 rounded-xl text-sm font-semibold tracking-wide text-cream-100 hover:bg-forest-900 transition-colors"
            >
              Enquiries
            </NavLink>
          </nav>
        </div>
      )}

      {/* Realtime Scroll Progress Bar */}
      <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-white/10 overflow-hidden pointer-events-none">
        <div
          className="h-full bg-gradient-to-r from-amber-400 via-emerald-400 to-amber-500 transition-all duration-150 ease-out"
          style={{ width: `${scrollProgress}%` }}
        />
      </div>
    </header>
  );
};
