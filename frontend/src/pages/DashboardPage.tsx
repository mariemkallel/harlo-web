import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/use-auth';

export function DashboardPage() {
  const { user, clearAuth } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    clearAuth();
    navigate('/login');
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between">
        <span className="text-lg font-semibold text-gray-900">Harlo</span>
        <div className="flex items-center gap-4">
          <span className="text-sm text-gray-600">{user?.displayName}</span>
          <button
            onClick={handleLogout}
            className="text-sm text-gray-500 hover:text-gray-900 transition-colors"
          >
            Sign out
          </button>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-6 py-12 text-center">
        <p className="text-4xl mb-4">👋</p>
        <h2 className="text-xl font-semibold text-gray-900 mb-2">
          You're in, {user?.displayName?.split(' ')[0]}
        </h2>
        <p className="text-sm text-gray-500">
          Your feed will appear here once you join or create a household group.
        </p>
      </main>
    </div>
  );
}
