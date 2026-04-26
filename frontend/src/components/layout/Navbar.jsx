import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import {
  Menu, X, Sun, Moon, Globe, ChevronDown,
  User, Settings, LogOut, LayoutDashboard,
  Search, ArrowLeftRight, Briefcase
} from 'lucide-react';

export default function Navbar() {
  const { t, i18n } = useTranslation();
  const { user, isAuthenticated, logout, setActiveRole } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);

  const toggleLanguage = () => {
    const newLang = i18n.language === 'en' ? 'ar' : 'en';
    i18n.changeLanguage(newLang);
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
    setShowUserMenu(false);
  };

  const handleSwitchRole = async () => {
    const newRole = user?.active_role === 'worker' ? 'client' : 'worker';
    // Instantly update active role in context and backend
    await setActiveRole(newRole);
    // Teleport to the appropriate dashboard
    navigate(newRole === 'worker' ? '/worker-dashboard' : '/client-dashboard');
    setShowUserMenu(false);
  };

  const isActive = (path) => location.pathname === path;

  // Completely separate UI links based on active role
  const navLinks = [];
  
  if (isAuthenticated) {
    if (user?.active_role === 'worker') {
      navLinks.push({ path: '/', label: t('nav.home') });
      navLinks.push({ path: '/worker-dashboard', label: t('nav.dashboard') });
    } else if (user?.active_role === 'client') {
      navLinks.push({ path: '/', label: t('nav.home') });
      navLinks.push({ path: '/search', label: t('nav.search') });
      navLinks.push({ path: '/client-dashboard', label: t('nav.dashboard') });
    } else {
      // Authenticated but no role selected
      navLinks.push({ path: '/', label: t('nav.home') });
      navLinks.push({ path: '/search', label: t('nav.search') });
    }
  } else {
    // Public visitor
    navLinks.push({ path: '/', label: t('nav.home') });
    navLinks.push({ path: '/search', label: t('nav.search') });
  }

  return (
    <motion.nav
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      className="fixed top-0 left-0 right-0 z-50 glass-strong"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 md:h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center shadow-lg shadow-primary-500/25 group-hover:shadow-primary-500/40 transition-shadow">
              <Briefcase className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-display font-bold gradient-text hidden sm:block">
              WorkerHub
            </span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map(link => (
              <Link
                key={link.path}
                to={link.path}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
                  isActive(link.path)
                    ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400'
                    : 'text-surface-600 dark:text-surface-300 hover:text-surface-900 dark:hover:text-white hover:bg-surface-100 dark:hover:bg-surface-800'
                }`}
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Desktop Actions */}
          <div className="hidden md:flex items-center gap-2">
            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="p-2.5 rounded-xl text-surface-500 hover:text-surface-900 dark:hover:text-white hover:bg-surface-100 dark:hover:bg-surface-800 transition-all"
              title={isDark ? t('nav.lightMode') : t('nav.darkMode')}
            >
              {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>

            {/* Language Toggle */}
            <button
              onClick={toggleLanguage}
              className="p-2.5 rounded-xl text-surface-500 hover:text-surface-900 dark:hover:text-white hover:bg-surface-100 dark:hover:bg-surface-800 transition-all flex items-center gap-1"
            >
              <Globe className="w-5 h-5" />
              <span className="text-xs font-semibold">{i18n.language === 'en' ? 'AR' : 'EN'}</span>
            </button>

            {isAuthenticated ? (
              /* User Menu */
              <div className="relative">
                <button
                  onClick={() => setShowUserMenu(!showUserMenu)}
                  className="flex items-center gap-2 p-1.5 ps-3 rounded-xl hover:bg-surface-100 dark:hover:bg-surface-800 transition-all"
                >
                  <span className="text-sm font-medium text-surface-700 dark:text-surface-200">
                    {(user?.name || user?.email?.split('@')[0] || 'User').split(' ')[0]}
                  </span>
                  <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white text-sm font-bold uppercase">
                    {(user?.name || user?.email || 'U').charAt(0)}
                  </div>
                  <ChevronDown className={`w-4 h-4 text-surface-400 transition-transform ${showUserMenu ? 'rotate-180' : ''}`} />
                </button>

                <AnimatePresence>
                  {showUserMenu && (
                    <>
                      <div className="fixed inset-0 z-40" onClick={() => setShowUserMenu(false)} />
                      <motion.div
                        initial={{ opacity: 0, y: 8, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 8, scale: 0.95 }}
                        transition={{ duration: 0.15 }}
                        className="absolute end-0 mt-2 w-56 rounded-xl glass-strong shadow-glass-lg overflow-hidden z-50"
                      >
                        <div className="px-4 py-3 border-b border-surface-200/50 dark:border-surface-700/50">
                          <p className="text-sm font-semibold text-surface-900 dark:text-white">{user?.name || user?.email?.split('@')[0]}</p>
                          <p className="text-xs text-surface-500">{user?.email}</p>
                          {user?.active_role && (
                            <span className="badge-primary mt-1 text-[10px]">
                              {user.active_role === 'client' ? '👤 Client' : '🔧 Worker'}
                            </span>
                          )}
                        </div>
                        <div className="py-1">
                          <button
                            onClick={() => { navigate(user?.active_role === 'worker' ? '/worker-dashboard' : '/client-dashboard'); setShowUserMenu(false); }}
                            className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-surface-700 dark:text-surface-200 hover:bg-surface-100 dark:hover:bg-surface-700/50 transition-colors"
                          >
                            <LayoutDashboard className="w-4 h-4" />
                            {t('nav.dashboard')}
                          </button>
                          <button
                            onClick={handleSwitchRole}
                            className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-surface-700 dark:text-surface-200 hover:bg-surface-100 dark:hover:bg-surface-700/50 transition-colors"
                          >
                            <ArrowLeftRight className="w-4 h-4" />
                            {user?.active_role === 'worker' ? 'Switch to Client' : 'Switch to Worker'}
                          </button>
                          <hr className="my-1 border-surface-200/50 dark:border-surface-700/50" />
                          <button
                            onClick={handleLogout}
                            className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-danger-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                          >
                            <LogOut className="w-4 h-4" />
                            {t('nav.logout')}
                          </button>
                        </div>
                      </motion.div>
                    </>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              /* Auth Buttons */
              <div className="flex items-center gap-2">
                <Link to="/login" className="btn-glass text-sm px-4 py-2">
                  {t('nav.login')}
                </Link>
                <Link to="/register" className="btn-primary text-sm px-4 py-2">
                  {t('nav.register')}
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="flex md:hidden items-center gap-2">
            <button onClick={toggleTheme} className="p-2 rounded-lg text-surface-500 hover:bg-surface-100 dark:hover:bg-surface-800">
              {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="p-2 rounded-lg text-surface-500 hover:bg-surface-100 dark:hover:bg-surface-800"
            >
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden glass-strong border-t border-surface-200/50 dark:border-surface-700/50"
          >
            <div className="px-4 py-4 space-y-2">
              {navLinks.map(link => (
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={() => setIsOpen(false)}
                  className={`block px-4 py-3 rounded-xl text-sm font-medium ${
                    isActive(link.path)
                      ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-600'
                      : 'text-surface-600 dark:text-surface-300'
                  }`}
                >
                  {link.label}
                </Link>
              ))}
              <button
                onClick={() => { toggleLanguage(); setIsOpen(false); }}
                className="w-full flex items-center gap-2 px-4 py-3 rounded-xl text-sm text-surface-600 dark:text-surface-300"
              >
                <Globe className="w-4 h-4" />
                {t('nav.language')}
              </button>
              {isAuthenticated ? (
                <>
                  <button
                    onClick={() => { handleSwitchRole(); setIsOpen(false); }}
                    className="w-full flex items-center gap-2 px-4 py-3 rounded-xl text-sm text-surface-600 dark:text-surface-300"
                  >
                    <ArrowLeftRight className="w-4 h-4" />
                    {user?.active_role === 'worker' ? 'Switch to Client' : 'Switch to Worker'}
                  </button>
                  <button
                    onClick={() => { handleLogout(); setIsOpen(false); }}
                    className="w-full flex items-center gap-2 px-4 py-3 rounded-xl text-sm text-danger-500"
                  >
                    <LogOut className="w-4 h-4" />
                    {t('nav.logout')}
                  </button>
                </>
              ) : (
                <div className="flex gap-2 pt-2">
                  <Link to="/login" onClick={() => setIsOpen(false)} className="btn-glass text-sm flex-1 text-center py-2.5">
                    {t('nav.login')}
                  </Link>
                  <Link to="/register" onClick={() => setIsOpen(false)} className="btn-primary text-sm flex-1 text-center py-2.5">
                    {t('nav.register')}
                  </Link>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
}
