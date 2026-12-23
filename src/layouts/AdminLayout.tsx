import React from 'react';
import { Outlet, NavLink, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Sprout, Package, Mail, Settings, LogOut, ExternalLink, LayoutDashboard } from 'lucide-react';

export const AdminLayout: React.FC = () => {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    navigate('/admin/login');
  };

  const navItems = [
    { name: 'Dashboard', path: '/admin', icon: LayoutDashboard, end: true },
    { name: 'Products', path: '/admin/products', icon: Package },
    { name: 'Enquiries', path: '/admin/enquiries', icon: Mail },
    { name: 'Site Settings', path: '/admin/settings', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-cream-50 flex flex-col text-botanical-deep">
      {/* Admin Header */}
      <header className="bg-forest-950 text-cream-100 border-b border-forest-900 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <div className="flex items-center gap-3">
              <Link to="/admin" className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-forest-800 text-forest-200 flex items-center justify-center">
                  <Sprout className="w-4 h-4" />
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="font-serif text-lg font-bold tracking-tight text-white">
                    Fieldbitez
                  </span>
                  <span className="text-[10px] font-mono uppercase tracking-wider text-forest-300 bg-forest-900 px-2 py-0.5 rounded-full border border-forest-800">
                    CMS Admin
                  </span>
                </div>
              </Link>
            </div>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center gap-1" aria-label="Admin Navigation">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    end={item.end}
                    className={({ isActive }) =>
                      `flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold tracking-wide transition-colors ${
                        isActive
                          ? 'bg-forest-800 text-white'
                          : 'text-cream-200/70 hover:text-white hover:bg-forest-900'
                      }`
                    }
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.name}</span>
                  </NavLink>
                );
              })}
            </nav>

            {/* User Profile & Actions */}
            <div className="flex items-center gap-3">
              <Link
                to="/"
                target="_blank"
                rel="noreferrer"
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-cream-200/80 hover:text-white hover:bg-forest-900 transition-colors"
                title="Open public website in new tab"
              >
                <span>View Store</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </Link>

              <div className="hidden lg:flex flex-col text-right pr-2">
                <span className="text-xs font-medium text-cream-100">{user?.email}</span>
                <span className="text-[10px] font-mono text-forest-400">Authorized Admin</span>
              </div>

              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-forest-900 hover:bg-forest-800 text-xs font-semibold text-cream-200 hover:text-white transition-colors border border-forest-800"
                title="Sign out of Admin CMS"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Navigation Bar */}
        <div className="md:hidden flex border-t border-forest-900 bg-forest-950/80 px-4 py-2 gap-2 overflow-x-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.end}
                className={({ isActive }) =>
                  `flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap ${
                    isActive
                      ? 'bg-forest-800 text-white'
                      : 'text-cream-200/70 hover:text-white'
                  }`
                }
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.name}</span>
              </NavLink>
            );
          })}
        </div>
      </header>

      {/* Main CMS Workspace */}
      <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        <Outlet />
      </main>

      {/* Admin Footer */}
      <footer className="bg-white border-t border-cream-200 py-4 text-center text-xs text-forest-700/70">
        <div className="max-w-7xl mx-auto px-4">
          Fieldbitez CMS &bull; InsForge Project Backend &bull; Row-Level Security Enforced
        </div>
      </footer>
    </div>
  );
};
