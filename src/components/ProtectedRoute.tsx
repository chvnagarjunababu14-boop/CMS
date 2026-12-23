import React from 'react';
import { Navigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ShieldAlert, ArrowLeft, LogOut, Loader2 } from 'lucide-react';

export const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, isAdmin, loading, signOut } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-cream-50">
        <div className="flex flex-col items-center gap-3 text-forest-800">
          <Loader2 className="w-8 h-8 animate-spin text-forest-700" />
          <span className="text-sm font-medium tracking-wide">
            Verifying Administrator Session...
          </span>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/admin/login" state={{ from: location }} replace />;
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-cream-50 p-4">
        <div className="max-w-md w-full bg-white border border-cream-200 rounded-3xl p-8 text-center shadow-card space-y-6">
          <div className="w-16 h-16 rounded-full bg-red-50 text-red-700 flex items-center justify-center mx-auto">
            <ShieldAlert className="w-8 h-8" />
          </div>
          <div className="space-y-2">
            <h1 className="font-serif text-2xl font-bold text-forest-950">
              Administrator Privileges Required
            </h1>
            <p className="text-sm text-forest-800/80 leading-relaxed">
              Your account (<span className="font-mono text-xs font-semibold">{user.email}</span>) is signed in but has not been granted administrative privileges for Fieldbitez CMS.
            </p>
          </div>
          <div className="pt-2 flex flex-col sm:flex-row gap-3 justify-center">
            <button
              onClick={() => signOut()}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full border border-cream-300 text-xs font-semibold text-forest-900 hover:bg-cream-100 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
            <Link
              to="/"
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-forest-900 text-cream-100 text-xs font-semibold hover:bg-forest-800 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Return to Storefront</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};
