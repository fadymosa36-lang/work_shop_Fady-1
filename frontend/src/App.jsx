import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Toaster } from 'react-hot-toast';

import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/auth/ProtectedRoute';
import './i18n/i18n';

import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';

import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import RoleSelection from './pages/RoleSelection';
import ClientDashboard from './pages/ClientDashboard';
import WorkerDashboard from './pages/WorkerDashboard';
import WorkerRegistration from './pages/WorkerRegistration';
import SearchResults from './pages/SearchResults';
import WorkerProfile from './pages/WorkerProfile';
import BookingPage from './pages/BookingPage';
import AdminDashboard from './pages/AdminDashboard';

// Pages that should not show navbar/footer
const fullscreenPages = ['/login', '/register', '/role-selection'];

function PageTransition({ children }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
    >
      {children}
    </motion.div>
  );
}

function AppContent() {
  const location = useLocation();
  const isFullscreen = fullscreenPages.includes(location.pathname);

  return (
    <>
      {!isFullscreen && <Navbar />}
      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          {/* Public routes */}
          <Route path="/" element={<PageTransition><Landing /></PageTransition>} />
          <Route path="/login" element={<PageTransition><Login /></PageTransition>} />
          <Route path="/register" element={<PageTransition><Register /></PageTransition>} />

          {/* Protected routes */}
          <Route path="/role-selection" element={<ProtectedRoute><PageTransition><RoleSelection /></PageTransition></ProtectedRoute>} />
          
          {/* Client-only routes */}
          <Route path="/client-dashboard" element={<ProtectedRoute allowedRoles={['client']}><PageTransition><ClientDashboard /></PageTransition></ProtectedRoute>} />
          <Route path="/search" element={<ProtectedRoute allowedRoles={['client']}><PageTransition><SearchResults /></PageTransition></ProtectedRoute>} />
          <Route path="/worker/:id" element={<ProtectedRoute allowedRoles={['client']}><PageTransition><WorkerProfile /></PageTransition></ProtectedRoute>} />
          <Route path="/booking/:workerId" element={<ProtectedRoute allowedRoles={['client']}><PageTransition><BookingPage /></PageTransition></ProtectedRoute>} />
          
          {/* Worker-only routes */}
          <Route path="/worker-dashboard" element={<ProtectedRoute allowedRoles={['worker']}><PageTransition><WorkerDashboard /></PageTransition></ProtectedRoute>} />
          <Route path="/worker-registration" element={<ProtectedRoute allowedRoles={['worker']}><PageTransition><WorkerRegistration /></PageTransition></ProtectedRoute>} />
          
          {/* Admin routes (future proofing) */}
          <Route path="/admin" element={<ProtectedRoute allowedRoles={['admin']}><PageTransition><AdminDashboard /></PageTransition></ProtectedRoute>} />
        </Routes>
      </AnimatePresence>
      {!isFullscreen && <Footer />}
      <Toaster
        position="top-right"
        toastOptions={{
          className: 'text-sm',
          style: {
            borderRadius: '12px',
            padding: '12px 16px',
          },
        }}
      />
    </>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router>
          <AppContent />
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}
