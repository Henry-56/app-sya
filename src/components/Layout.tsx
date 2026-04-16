import React from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Shield, Home, Settings, CreditCard, History, LogOut } from 'lucide-react';
import { cn } from '../lib/utils';

export const Layout: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!user) {
    return <Outlet />;
  }

  const navItems = [
    { path: '/', icon: Home, label: 'Dashboard' },
    { path: '/settings', icon: Settings, label: 'Regiones' },
    { path: '/simulate', icon: CreditCard, label: 'Simulador' },
    { path: '/history', icon: History, label: 'Historial' },
  ];

  return (
    <div className="min-h-screen bg-app-bg flex flex-col md:flex-row font-sans text-app-text">
      {/* Mobile Top Bar */}
      <header className="md:hidden flex items-center justify-between p-4 border-b border-app-border bg-app-card sticky top-0 z-20">
        <div className="flex items-center gap-2 font-bold">
          <Shield className="w-6 h-6 text-app-accent" />
          <span className="text-app-success">GeoSecure</span>
        </div>
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-app-accent/20 flex items-center justify-center text-sm font-bold text-app-accent border border-app-accent/30">
            {user.email.charAt(0).toUpperCase()}
          </div>
          <button onClick={handleLogout} className="text-app-danger p-1.5 rounded-lg hover:bg-app-danger/10 transition-colors">
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-64 bg-app-bg border-r border-app-border flex-col sticky top-0 h-screen">
        <div className="p-6 flex items-center gap-3 border-b border-app-border">
          <div className="text-app-accent">
            <Shield className="w-6 h-6" />
          </div>
          <span className="text-xl font-bold tracking-tight">
            <span className="text-app-accent">Geo</span>
            <span className="text-app-success">Secure</span>
          </span>
        </div>
        
        <div className="p-6">
          <nav className="space-y-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors",
                    isActive 
                      ? "bg-app-accent/10 text-app-accent font-semibold" 
                      : "text-app-muted hover:bg-black/5 hover:text-app-text"
                  )}
                >
                  <Icon className={cn("w-5 h-5", isActive ? "text-app-accent" : "text-app-muted")} />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="mt-auto p-6 border-t border-app-border">
          <div className="text-xs text-app-muted mb-4 px-3 flex items-center gap-2">
            System Status: <span className="text-app-success">Online</span>
          </div>
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-app-danger hover:bg-app-danger/10 transition-colors"
          >
            <LogOut className="w-5 h-5" />
            Cerrar Sesión
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-4 md:p-8 overflow-auto pb-24 md:pb-8">
        <div className="max-w-5xl mx-auto">
          <div className="hidden md:flex justify-between items-center mb-8">
            <div>
              {/* Page title space */}
            </div>
            <div className="flex items-center gap-3 bg-app-card px-4 py-2 rounded-full border border-app-border">
              <div className="w-6 h-6 rounded-full bg-app-accent flex items-center justify-center text-xs font-bold text-white">
                {user.email.charAt(0).toUpperCase()}
              </div>
              <span className="text-sm font-medium text-app-text">{user.email}</span>
            </div>
          </div>
          <Outlet />
        </div>
      </main>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-app-card border-t border-app-border flex justify-around items-center p-2 z-20 pb-safe">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={cn(
                "flex flex-col items-center gap-1 p-2 rounded-lg min-w-[64px] transition-colors",
                isActive ? "text-app-accent" : "text-app-muted hover:text-app-text"
              )}
            >
              <Icon className={cn("w-5 h-5", isActive ? "fill-app-accent/20" : "")} />
              <span className="text-[10px] font-medium">{item.label.split(' ')[0]}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
};
