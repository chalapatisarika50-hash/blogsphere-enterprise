import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, Link } from 'react-router-dom';
import { 
  Heart, 
  BookOpen, 
  CheckCircle, 
  AlertCircle, 
  Info, 
  X, 
  Twitter, 
  Github, 
  Linkedin,
  Sparkles
} from 'lucide-react';
import { User } from './types';
import { getCurrentUser, clearAuth } from './utils/api';

// Pages
import Home from './pages/Home';
import PostDetail from './pages/PostDetail';
import Dashboard from './pages/Dashboard';
import Auth from './pages/Auth';
import Admin from './pages/Admin';
import About from './pages/About';
import Contact from './pages/Contact';

// Components
import Navbar from './components/Navbar';

interface CustomToast {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [toasts, setToasts] = useState<CustomToast[]>([]);
  
  // Theme Configuration State
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem('blogsphere_dark_mode');
    return saved === 'true'; // Default to light unless explicitly set to True
  });

  // Check user session on launch
  useEffect(() => {
    setCurrentUser(getCurrentUser());
  }, []);

  // Sync Dark Mode state standard class on HTML documentElement
  useEffect(() => {
    const doc = window.document.documentElement;
    if (darkMode) {
      doc.classList.add('dark');
    } else {
      doc.classList.remove('dark');
    }
    localStorage.setItem('blogsphere_dark_mode', String(darkMode));
  }, [darkMode]);

  // Notifications Dispatcher Helper
  const addNotification = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    const id = `toast-${Date.now()}`;
    const newToast: CustomToast = { id, message, type };
    
    setToasts((prev) => [...prev, newToast]);

    // Triggers self destruction after 4 seconds
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Auth synchronization trigger
  const handleAuthSuccess = () => {
    setCurrentUser(getCurrentUser());
  };

  const handleLogout = () => {
    clearAuth();
    setCurrentUser(null);
    addNotification('Successfully logged out of your session', 'info');
  };

  const handleProfileSync = (updatedUser: User) => {
    setCurrentUser(updatedUser);
  };

  return (
    <BrowserRouter>
      <div className="flex flex-col min-h-screen bg-editorial-cream dark:bg-editorial-dark-charcoal text-editorial-charcoal dark:text-editorial-cream transition-colors duration-300">
        
        {/* Sticky Header Navigation */}
        <Navbar 
          currentUser={currentUser} 
          onLogout={handleLogout} 
          darkMode={darkMode}
          onToggleTheme={() => setDarkMode(!darkMode)}
        />

        {/* Outer Layout / Pages Body Wrapper */}
        <main className="flex-grow">
          <Routes>
            <Route path="/" element={<Home currentUser={currentUser} addNotification={addNotification} />} />
            <Route path="/posts/:id" element={<PostDetail currentUser={currentUser} addNotification={addNotification} />} />
            
            <Route 
              path="/dashboard" 
              element={
                currentUser ? (
                  <Dashboard 
                    currentUser={currentUser} 
                    onProfileUpdate={handleProfileSync} 
                    addNotification={addNotification} 
                  />
                ) : (
                  <Navigate to="/auth" replace />
                )
              } 
            />
            
            <Route 
              path="/admin" 
              element={
                currentUser && currentUser.role === 'admin' ? (
                  <Admin currentUser={currentUser} addNotification={addNotification} />
                ) : (
                  <Navigate to="/" replace />
                )
              } 
            />

            <Route path="/auth" element={<Auth onAuthSuccess={handleAuthSuccess} addNotification={addNotification} />} />
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>

        {/* Corporate Elegant Footer */}
        <footer className="border-t border-black/10 dark:border-white/10 bg-white/80 dark:bg-editorial-dark-charcoal/80 backdrop-blur-md transition-colors py-10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6 pb-6 border-b border-black/5 dark:border-white/5">
              
              {/* Brand Footer lines */}
              <div className="space-y-2">
                <Link to="/" className="flex flex-col">
                  <span className="font-sans font-black tracking-tighter text-xl text-editorial-charcoal dark:text-editorial-cream">
                    BLOGSPHERE
                  </span>
                  <p className="font-mono text-[9px] uppercase tracking-widest text-[#1A1A1A]/40 dark:text-white/40 mt-[-2px]">
                    SYSTEM MANIFEST v2.0
                  </p>
                </Link>
                <p className="text-xs text-gray-400 dark:text-gray-500 max-w-sm">
                  The ultimate high-contrast full-stack markdown blogging playground. Built with Express file-locks, custom JSON matrices, and clean React routes.
                </p>
              </div>

              {/* Auxiliary Quick Links columns */}
              <div className="flex flex-wrap gap-8 text-xs text-gray-500 dark:text-gray-400 font-medium">
                <div className="space-y-2.5">
                  <p className="font-bold text-editorial-charcoal dark:text-editorial-cream uppercase tracking-wider text-[11px]">Product</p>
                  <ul className="space-y-1.5">
                    <li><Link to="/" className="hover:text-rose-600 transition-colors">Article Index</Link></li>
                    <li><Link to="/about" className="hover:text-rose-600 transition-colors">Tech Specs</Link></li>
                    <li><Link to="/contact" className="hover:text-rose-600 transition-colors">Support Desk</Link></li>
                  </ul>
                </div>

                <div className="space-y-2.5">
                  <p className="font-bold text-editorial-charcoal dark:text-editorial-cream uppercase tracking-wider text-[11px]">Developer Tools</p>
                  <ul className="space-y-1.5">
                    <li><Link to="/auth" className="hover:text-rose-600 text-rose-500 font-semibold transition-colors">Demo Sandbox Login</Link></li>
                    <li><Link to="/admin" className="hover:text-rose-600 transition-colors">App Moderation</Link></li>
                  </ul>
                </div>
              </div>

            </div>

            {/* Downmost legal copywright notes and social icons */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between text-xs text-gray-400 gap-4">
              <p>© {new Date().getFullYear()} BlogSphere Platform. Open-source engineering license. All rights reserved.</p>
              
              <div className="flex items-center gap-6">
                <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-tighter text-editorial-charcoal/60 dark:text-editorial-cream/60">
                  <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                  <span>SYSTEM OPERATIONAL</span>
                </div>

                <div className="flex space-x-3.5">
                  <button className="p-1.5 text-gray-400 hover:text-rose-600 dark:hover:text-rose-450 hover:bg-black/5 dark:hover:bg-white/5 rounded-lg transition-all">
                    <Twitter className="h-4 w-4" />
                  </button>
                  <button className="p-1.5 text-gray-400 hover:text-rose-600 dark:hover:text-rose-450 hover:bg-black/5 dark:hover:bg-white/5 rounded-lg transition-all">
                    <Github className="h-4 w-4" />
                  </button>
                  <button className="p-1.5 text-gray-400 hover:text-rose-600 dark:hover:text-rose-450 hover:bg-black/5 dark:hover:bg-white/5 rounded-lg transition-all">
                    <Linkedin className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>

          </div>
        </footer>

        {/* Floating Custom Notification Banner container */}
        <div className="fixed bottom-5 right-5 z-[999] p-4 flex flex-col space-y-2">
          {toasts.map((toast) => (
            <div
              key={toast.id}
              className={`flex items-center space-x-3 rounded-2xl p-4 shadow-lg border animate-slideIn ${
                toast.type === 'success'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-emerald-950/90 dark:border-emerald-900/50 dark:text-emerald-350'
                  : toast.type === 'error'
                  ? 'bg-rose-50 border-rose-200 text-rose-800 dark:bg-rose-950/90 dark:border-rose-900/50 dark:text-rose-350'
                  : 'bg-indigo-50 border-indigo-200 text-indigo-805 dark:bg-indigo-950/90 dark:border-indigo-900/50 dark:text-indigo-350'
              }`}
            >
              <div className="flex-shrink-0">
                {toast.type === 'success' && <CheckCircle className="h-5 w-5 text-emerald-500" />}
                {toast.type === 'error' && <AlertCircle className="h-5 w-5 text-rose-500 animate-pulse" />}
                {toast.type === 'info' && <Info className="h-5 w-5 text-indigo-500" />}
              </div>
              <p className="text-xs font-semibold leading-normal flex-grow line-clamp-2 max-w-sm">{toast.message}</p>
              <button
                onClick={() => removeToast(toast.id)}
                className="p-0.5 hover:bg-white/20 dark:hover:bg-black/25 rounded-md transition"
              >
                <X className="h-3.5 w-3.5 opacity-60 hover:opacity-100" />
              </button>
            </div>
          ))}
        </div>

      </div>
    </BrowserRouter>
  );
}
