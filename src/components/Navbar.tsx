import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  BookOpen, 
  Sun, 
  Moon, 
  Menu, 
  X, 
  LogOut, 
  User as UserIcon, 
  LayoutDashboard, 
  ShieldAlert, 
  PlusCircle, 
  Sparkles,
  Award,
  Bell,
  Check,
  Flame,
  UserCheck,
  MessageSquare,
  Gift
} from 'lucide-react';
import { User, AppNotification } from '../types';
import { api } from '../utils/api';

interface NavbarProps {
  currentUser: User | null;
  onLogout: () => void;
  darkMode: boolean;
  onToggleTheme: () => void;
}

export default function Navbar({ currentUser, onLogout, darkMode, onToggleTheme }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const navigate = useNavigate();

  // Load and refresh notifications
  useEffect(() => {
    if (currentUser) {
      loadNotifs();
      // Setup a simulated live notification checking poll every 10 seconds!
      const timer = setInterval(() => {
        loadNotifs();
      }, 10000);
      return () => clearInterval(timer);
    } else {
      setNotifications([]);
    }
  }, [currentUser]);

  const loadNotifs = async () => {
    try {
      const list = await api.getNotifications();
      setNotifications(list);
    } catch (e) {
      console.error("Failed to load global workspace notifications", e);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await api.readAllNotifications();
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    } catch (e) {
      console.error("Failed marking read items", e);
    }
  };

  const handleReadSingle = async (id: string) => {
    try {
      await api.readNotification(id);
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
    } catch (e) {
      console.error("Failed reading warning", e);
    }
  };

  const handleLogoutClick = () => {
    onLogout();
    setDropdownOpen(false);
    setNotifDropdownOpen(false);
    navigate('/');
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <header className="sticky top-0 z-50 w-full border-b border-black/10 dark:border-white/10 bg-white/80 dark:bg-editorial-dark-charcoal/80 backdrop-blur-md transition-colors duration-300 shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          
          {/* Logo Brand */}
          <Link to="/" className="flex items-center space-x-2 group">
            <div className="flex flex-col">
              <span className="font-sans font-black text-2xl tracking-tighter text-editorial-charcoal dark:text-editorial-cream transition-colors group-hover:text-rose-600 dark:group-hover:text-rose-450 uppercase leading-none">
                BLOGSPHERE
              </span>
              <span className="font-mono text-[9px] text-[#1A1A1A]/40 dark:text-white/40 tracking-widest mt-0.5 uppercase">
                PERSPECTIVES & ESSAYS
              </span>
            </div>
          </Link>

          {/* Desktop Core Navigation */}
          <nav className="hidden md:flex items-center space-x-8">
            <Link to="/" className="text-[11px] font-bold uppercase tracking-widest text-[#1A1A1A]/60 hover:text-black dark:text-white/60 dark:hover:text-white transition-colors">
              Feed
            </Link>
            <Link to="/about" className="text-[11px] font-bold uppercase tracking-widest text-[#1A1A1A]/60 hover:text-black dark:text-white/60 dark:hover:text-white transition-colors">
              About
            </Link>
            <Link to="/contact" className="text-[11px] font-bold uppercase tracking-widest text-[#1A1A1A]/60 hover:text-black dark:text-white/60 dark:hover:text-white transition-colors">
              Contact
            </Link>
          </nav>

          {/* User Controls & Actions */}
          <div className="hidden md:flex items-center space-x-4">
            {/* Theme Toggle Button */}
            <button
              onClick={onToggleTheme}
              className="p-2 rounded-full text-editorial-charcoal/60 hover:text-editorial-charcoal dark:text-editorial-cream/60 dark:hover:text-editorial-cream hover:bg-black/5 dark:hover:bg-white/5 transition-all active:scale-95"
              title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              {darkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </button>

            {currentUser ? (
              <div className="flex items-center space-x-4">
                {/* Plus Post Shortcut */}
                <Link
                  to="/dashboard"
                  state={{ openWrite: true }}
                  className="inline-flex items-center space-x-1.5 text-[11px] font-bold uppercase tracking-wider px-5 py-2.5 bg-black text-white dark:bg-white dark:text-black rounded-full hover:bg-black/90 dark:hover:bg-white/90 transition-all shadow-sm active:scale-95"
                >
                  <PlusCircle className="h-4 w-4" />
                  <span>Write Post</span>
                </Link>

                {/* Real-time Notifications drop-down */}
                <div className="relative">
                  <button
                    onClick={() => {
                      setNotifDropdownOpen(!notifDropdownOpen);
                      setDropdownOpen(false);
                    }}
                    className="relative p-2 rounded-full text-editorial-charcoal/60 hover:text-editorial-charcoal dark:text-editorial-cream/60 dark:hover:text-editorial-cream hover:bg-black/5 dark:hover:bg-white/5 transition-all active:scale-95 cursor-pointer"
                    title="View alerts"
                  >
                    <Bell className="h-5 w-5" />
                    {unreadCount > 0 && (
                      <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-rose-600 text-[9px] font-bold text-white leading-none animate-pulse">
                        {unreadCount}
                      </span>
                    )}
                  </button>

                  {notifDropdownOpen && (
                    <>
                      <div 
                        className="fixed inset-0 z-10" 
                        onClick={() => setNotifDropdownOpen(false)}
                      />
                      <div className="absolute right-0 mt-2 w-72 sm:w-80 origin-top-right rounded-2xl bg-white dark:bg-[#161615] border border-black/10 dark:border-white/10 p-3 shadow-xl z-20 transition-all max-h-96 overflow-y-auto">
                        <div className="flex items-center justify-between pb-2 mb-2 border-b border-black/5 dark:border-white/5">
                          <span className="text-xs font-bold uppercase tracking-wider text-editorial-charcoal dark:text-editorial-cream">
                            Notifications ({unreadCount})
                          </span>
                          {unreadCount > 0 && (
                            <button 
                              onClick={handleMarkAllRead}
                              className="text-[10px] text-rose-600 dark:text-rose-455 hover:underline font-semibold"
                            >
                              Mark all read
                            </button>
                          )}
                        </div>

                        <div className="space-y-1">
                          {notifications.length === 0 ? (
                            <div className="py-6 text-center text-xs text-gray-400">
                              No notices to view
                            </div>
                          ) : (
                            notifications.map((n) => (
                              <div 
                                key={n.id}
                                onClick={() => {
                                  handleReadSingle(n.id);
                                  setNotifDropdownOpen(false);
                                  navigate('/dashboard');
                                }}
                                className={`flex items-start gap-2.5 text-left p-2 rounded-xl transition-all cursor-pointer ${
                                  n.read 
                                    ? 'bg-transparent opacity-75 hover:bg-black/5 dark:hover:bg-white/5' 
                                    : 'bg-rose-50/50 dark:bg-rose-950/20 hover:bg-rose-50 dark:hover:bg-rose-950/30'
                                }`}
                              >
                                <div className="mt-0.5 p-1 rounded bg-black/5 dark:bg-white/5">
                                  {n.type === 'achievement' && <Flame className="h-3.5 w-3.5 text-amber-500" />}
                                  {n.type === 'comment' && <MessageSquare className="h-3.5 w-3.5 text-sky-500" />}
                                  {n.type === 'follow' && <UserCheck className="h-3.5 w-3.5 text-emerald-500" />}
                                  {n.type === 'like' && <Bell className="h-3.5 w-3.5 text-rose-500" />}
                                  {n.type === 'moderation' && <ShieldAlert className="h-3.5 w-3.5 text-red-500" />}
                                  {n.type === 'announcement' && <Sparkles className="h-3.5 w-3.5 text-indigo-500" />}
                                </div>
                                <div className="flex-1 space-y-0.5 min-w-0">
                                  <p className="text-xs font-semibold leading-normal truncate text-editorial-charcoal dark:text-editorial-cream">
                                    {n.title}
                                  </p>
                                  <p className="text-[10px] leading-relaxed text-gray-500 dark:text-gray-400 line-clamp-2">
                                    {n.message}
                                  </p>
                                  <p className="text-[8px] font-mono text-gray-400">
                                    {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                  </p>
                                </div>
                                {!n.read && (
                                  <span className="w-1.5 h-1.5 rounded-full bg-rose-600 mt-2 flex-shrink-0" />
                                )}
                              </div>
                            ))
                          )}
                        </div>
                      </div>
                    </>
                  )}
                </div>

                {/* Profile Controls Dropdown */}
                <div className="relative">
                  <button
                    onClick={() => {
                      setDropdownOpen(!dropdownOpen);
                      setNotifDropdownOpen(false);
                    }}
                    className="flex items-center space-x-2 p-1 rounded-full border border-black/10 dark:border-white/10 hover:shadow-sm focus:outline-none transition-shadow"
                  >
                    <img
                      src={currentUser.profileImage}
                      alt={currentUser.name}
                      className="h-8 w-8 rounded-full object-cover bg-gray-100 dark:bg-gray-800"
                    />
                    <span className="text-xs font-semibold pr-2 text-editorial-charcoal dark:text-editorial-cream">
                      {currentUser.name}
                    </span>
                  </button>

                  {dropdownOpen && (
                    <>
                      <div 
                        className="fixed inset-0 z-10" 
                        onClick={() => setDropdownOpen(false)}
                      />
                      <div className="absolute right-0 mt-2 w-52 origin-top-right rounded-lg bg-white dark:bg-[#161615] border border-black/10 dark:border-white/10 p-2 shadow-lg z-20 transition-all">
                        <div className="px-3 py-2 border-b border-gray-100 dark:border-gray-800">
                          <p className="text-xs text-gray-400">Signed in as</p>
                          <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{currentUser.email}</p>
                          {currentUser.role === 'admin' && (
                            <span className="mt-1 inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-red-100 text-red-800 dark:bg-red-950/40 dark:text-red-400">
                              <Award className="h-2.5 w-2.5 mr-0.5" /> Core Admin
                            </span>
                          )}
                        </div>
                        
                        <Link
                          to="/dashboard"
                          onClick={() => setDropdownOpen(false)}
                          className="flex items-center space-x-2 rounded-lg px-3 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800/50"
                        >
                          <LayoutDashboard className="h-4 w-4 text-gray-400" />
                          <span>Dashboard</span>
                        </Link>

                        {currentUser.role === 'admin' && (
                          <Link
                            to="/admin"
                            onClick={() => setDropdownOpen(false)}
                            className="flex items-center space-x-2 rounded-lg px-3 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/25"
                          >
                            <ShieldAlert className="h-4 w-4" />
                            <span className="font-semibold">App Moderation</span>
                          </Link>
                        )}

                        <hr className="my-1 border-gray-100 dark:border-gray-800" />

                        <button
                          onClick={handleLogoutClick}
                          className="flex w-full items-center space-x-2 rounded-lg px-3 py-2 text-left text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20"
                        >
                          <LogOut className="h-4 w-4" />
                          <span>Log Out</span>
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex items-center space-x-4">
                <Link
                  to="/auth"
                  className="text-[11px] font-bold uppercase tracking-widest text-[#1A1A1A]/70 hover:text-black dark:text-white/70 dark:hover:text-white transition-colors"
                >
                  Log In
                </Link>
                <Link
                  to="/auth"
                  state={{ isRegister: true }}
                  className="text-[11px] font-bold uppercase tracking-wider text-white dark:text-black bg-black dark:bg-white hover:bg-black/90 dark:hover:bg-white/90 px-5 py-2.5 rounded-full transition-all active:scale-95 shadow-sm"
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>

          {/* Handheld/Mobile Hamburger Button */}
          <div className="flex items-center space-x-2 md:hidden">
            <button
              onClick={onToggleTheme}
              className="p-2 rounded-full text-editorial-charcoal/60 hover:text-editorial-charcoal dark:text-editorial-cream/60 dark:hover:text-editorial-cream hover:bg-black/5 dark:hover:bg-white/5"
            >
              {darkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </button>
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="p-2 rounded-full text-editorial-charcoal/60 hover:text-editorial-charcoal dark:text-editorial-cream/60 dark:hover:text-editorial-cream hover:bg-black/5 dark:hover:bg-white/5"
            >
              {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Sidebar Flyout */}
      {mobileOpen && (
        <div className="border-t border-black/10 dark:border-white/10 md:hidden bg-white dark:bg-[#161615] py-4 px-4 space-y-3 animate-fadeIn">
          <Link
            to="/"
            onClick={() => setMobileOpen(false)}
            className="block px-3 py-2 rounded text-xs font-bold uppercase tracking-widest text-editorial-charcoal/70 dark:text-editorial-cream/70 hover:bg-black/5 dark:hover:bg-white/5"
          >
            Feed
          </Link>
          <Link
            to="/about"
            onClick={() => setMobileOpen(false)}
            className="block px-3 py-2 rounded text-xs font-bold uppercase tracking-widest text-editorial-charcoal/70 dark:text-editorial-cream/70 hover:bg-black/5 dark:hover:bg-white/5"
          >
            About
          </Link>
          <Link
            to="/contact"
            onClick={() => setMobileOpen(false)}
            className="block px-3 py-2 rounded text-xs font-bold uppercase tracking-widest text-editorial-charcoal/70 dark:text-editorial-cream/70 hover:bg-black/5 dark:hover:bg-white/5"
          >
            Contact
          </Link>

          <hr className="border-black/5 dark:border-white/5" />

          {currentUser ? (
            <div className="space-y-2 pt-2">
              <div className="flex items-center space-x-2 px-3 pb-2">
                <img
                  src={currentUser.profileImage}
                  alt={currentUser.name}
                  className="h-8 w-8 rounded-full object-cover"
                />
                <div>
                  <h4 className="text-sm font-semibold truncate text-editorial-charcoal dark:text-editorial-cream">{currentUser.name}</h4>
                  <p className="text-xs text-gray-400 truncate">{currentUser.email}</p>
                </div>
              </div>

              <Link
                to="/dashboard"
                onClick={() => setMobileOpen(false)}
                className="flex items-center space-x-2 px-3 py-2 rounded text-xs font-bold uppercase tracking-wider text-editorial-charcoal/70 dark:text-editorial-cream/70 hover:bg-black/5 dark:hover:bg-white/5"
              >
                <LayoutDashboard className="h-4 w-4 text-gray-400" />
                <span>My Dashboard</span>
              </Link>

              {currentUser.role === 'admin' && (
                <Link
                  to="/admin"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center space-x-2 px-3 py-2 rounded text-xs font-bold uppercase tracking-wider text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/20"
                >
                  <ShieldAlert className="h-4 w-4" />
                  <span>Moderation Console</span>
                </Link>
              )}

              <button
                onClick={handleLogoutClick}
                className="flex w-full items-center space-x-2 px-3 py-2 rounded text-xs font-bold uppercase tracking-wider text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20"
              >
                <LogOut className="h-4 w-4" />
                <span>Log Out</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2 pt-2">
              <Link
                to="/auth"
                onClick={() => setMobileOpen(false)}
                className="text-center py-2 px-4 border border-black/10 dark:border-white/10 rounded-full text-xs font-bold uppercase tracking-wider text-editorial-charcoal dark:text-editorial-cream"
              >
                Log In
              </Link>
              <Link
                to="/auth"
                state={{ isRegister: true }}
                onClick={() => setMobileOpen(false)}
                className="text-center py-2 px-4 bg-black text-white dark:bg-white dark:text-black rounded-full text-xs font-bold uppercase tracking-wider"
              >
                Get Started
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
