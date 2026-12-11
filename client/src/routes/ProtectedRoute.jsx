import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../features/auth/useAuth.js';

export default function ProtectedRoute() {
  const { user, loading, sessionError } = useAuth();
  if (loading) return <main className="auth-page"><p role="status">Checking your session…</p></main>;
  if (sessionError) return <main className="auth-page"><p role="alert">{sessionError}</p></main>;
  return user ? <Outlet /> : <Navigate to="/login" replace />;
}
