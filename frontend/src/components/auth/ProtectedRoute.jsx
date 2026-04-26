import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

/**
 * ProtectedRoute — wraps routes that require authentication.
 * If not authenticated → redirects to /login with return URL.
 * Shows loading spinner during auth initialization.
 */
export default function ProtectedRoute({ children, allowedRoles }) {
  const { isAuthenticated, isLoading, user } = useAuth();
  const location = useLocation();

  // Wait for auth to initialize
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface-50 dark:bg-surface-950">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-4 border-primary-500/30 border-t-primary-500 rounded-full animate-spin" />
          <p className="text-sm text-surface-400 font-medium">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    // Save the attempted URL so we can redirect after login
    return <Navigate to="/login" state={{ from: location.pathname + location.search }} replace />;
  }

  // Check if a specific role is required
  if (allowedRoles && user) {
    // If user has no active role selected yet, force them to choose one
    if (!user.active_role) {
      if (location.pathname !== '/role-selection') {
        return <Navigate to="/role-selection" replace />;
      }
    } else {
      // If user has an active role, check if it is allowed on this route
      if (!allowedRoles.includes(user.active_role)) {
        // Redirect to their proper dashboard if forbidden
        const fallback = user.active_role === 'worker' ? '/worker-dashboard' : '/client-dashboard';
        return <Navigate to={fallback} replace />;
      }
    }
  }

  return children;
}
