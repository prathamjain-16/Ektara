import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Home,
  CreditCard,
  Wallet,
  GraduationCap,
  Users,
  Settings,
  Menu,
  X,
  LogOut,
  Sun,
  Moon,
  AlertCircle,
  Shield,
} from 'lucide-react';
import { Button } from './ui/button';

export const Layout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
    document.documentElement.classList.toggle('dark');
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { path: '/dashboard', icon: Home, label: 'Dashboard', roles: ['borrower', 'agent', 'admin'] },
    { path: '/apply-loan', icon: CreditCard, label: 'Apply for Loan', roles: ['borrower'] },
    { path: '/my-loans', icon: Wallet, label: 'My Loans', roles: ['borrower'] },
    { path: '/repayments', icon: Wallet, label: 'Repayments', roles: ['borrower'] },
    { path: '/coaching', icon: GraduationCap, label: 'Coaching', roles: ['borrower'] },
    { path: '/agent-hub', icon: Shield, label: 'Agent Hub', roles: ['agent'] },
    { path: '/admin', icon: Settings, label: 'Admin', roles: ['admin'] },
    { path: '/settings', icon: Settings, label: 'Settings', roles: ['borrower', 'agent', 'admin'] },
  ];

  const filteredNavItems = navItems.filter((item) =>
    user ? item.roles.includes(user.role) : false
  );

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white dark:bg-surface-dark border-b border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="flex items-center justify-between h-16 px-4">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="lg:hidden"
              data-testid="sidebar-toggle"
            >
              {sidebarOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </Button>
            <Link to="/" className="flex items-center gap-2" data-testid="logo-link">
              <img
                src="https://customer-assets.emergentagent.com/job_2311f294-bf6c-42c1-9134-83ca44df8301/artifacts/ta8ejr4x_Gemini_Generated_Image_zdex30zdex30zdex.png"
                alt="Ektara Logo"
                className="h-10 w-auto"
              />
            </Link>
          </div>

          <div className="flex items-center gap-4">
            {user?.role === 'borrower' && (
              <Button
                onClick={() => navigate('/contingency')}
                className="bg-accent hover:bg-accent/90 text-white font-medium hidden sm:flex"
                data-testid="emergency-request-button"
              >
                <AlertCircle className="h-4 w-4 mr-2" />
                Request Emergency
              </Button>
            )}

            <Button
              variant="ghost"
              size="icon"
              onClick={toggleDarkMode}
              data-testid="theme-toggle"
            >
              {darkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </Button>

            {user && (
              <div className="flex items-center gap-2">
                <div className="h-10 w-10 rounded-full bg-primary text-white flex items-center justify-center font-semibold">
                  {user.name ? user.name[0].toUpperCase() : 'U'}
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar */}
        <aside
          className={`fixed left-0 top-16 h-[calc(100vh-4rem)] w-64 bg-primary text-white transform transition-transform duration-300 z-40 overflow-y-auto ${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full'
          } lg:translate-x-0`}
          data-testid="sidebar"
        >
          <nav className="p-4 space-y-2">
            {filteredNavItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                    isActive
                      ? 'bg-secondary text-primary font-semibold'
                      : 'hover:bg-white/10 text-white/90'
                  }`}
                  data-testid={`nav-${item.label.toLowerCase().replace(/\s+/g, '-')}`}
                >
                  <Icon className="h-5 w-5" />
                  <span>{item.label}</span>
                </Link>
              );
            })}

            <button
              onClick={handleLogout}
              className="flex items-center gap-3 px-4 py-3 rounded-lg transition-all hover:bg-red-500/20 text-white/90 w-full mt-8"
              data-testid="logout-button"
            >
              <LogOut className="h-5 w-5" />
              <span>Logout</span>
            </button>
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 lg:ml-64 p-4 md:p-6 lg:p-8">
          <div className="max-w-7xl mx-auto">{children}</div>
        </main>
      </div>

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
};
