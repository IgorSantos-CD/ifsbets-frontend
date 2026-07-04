import { Outlet, Navigate } from 'react-router-dom';
import { useAuthStore }     from '../../store/auth';
import { Sidebar }          from './Sidebar';
import { useWebSocket }     from '../../hooks/useWebSocket';

export function AppLayout() {
  const token = useAuthStore(s => s.token);

  useWebSocket();

  if (!token) return <Navigate to="/login" replace />;

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <main className="flex-1 overflow-auto p-6 animate-fade-in">
        <Outlet />
      </main>
    </div>
  );
}