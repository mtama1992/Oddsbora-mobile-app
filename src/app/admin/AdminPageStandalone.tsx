import { ArrowLeft, LogOut, Shield } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import AdminPage from './AdminPage';
import { Button } from '@/app/components/ui/button';

export default function AdminPageStandalone() {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('adminAuthenticated');
    localStorage.removeItem('adminLoginTime');
    navigate('/admin/login');
  };

  return (
    <div className="min-h-screen bg-gray-950">
      {/* Header for standalone admin page */}
      <header className="bg-gray-900 border-b border-gray-800 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-14 sm:h-16">
            <button
              onClick={() => navigate('/')}
              className="flex items-center gap-2 text-gray-400 hover:text-white transition"
            >
              <ArrowLeft className="w-5 h-5" />
              <span className="text-sm sm:text-base">Back to App</span>
            </button>
            <div className="flex items-center gap-3 sm:gap-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-gradient-to-r from-green-400 to-green-600 flex items-center justify-center">
                  <Shield className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
                </div>
                <div className="hidden sm:block">
                  <h1 className="text-white font-bold text-lg">Admin Panel</h1>
                  <p className="text-gray-400 text-xs">Manage predictions & categories</p>
                </div>
                <div className="block sm:hidden">
                  <h1 className="text-white font-bold text-base">Admin</h1>
                </div>
              </div>
              <Button
                onClick={handleLogout}
                variant="outline"
                className="flex items-center gap-2 text-xs sm:text-sm border-gray-700 text-gray-300 hover:text-white hover:bg-gray-800"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">Logout</span>
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Admin content with responsive padding */}
      <main className="max-w-7xl mx-auto px-0 sm:px-4 lg:px-6 py-4 sm:py-6">
        <AdminPage />
      </main>

      {/* Footer for standalone version */}
      <footer className="bg-gray-900 border-t border-gray-800 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="text-center sm:text-left">
              <p className="text-white font-bold text-sm sm:text-base">ODDSBORA Admin</p>
              <p className="text-gray-400 text-xs sm:text-sm">Prediction Management System</p>
            </div>
            <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-4 text-xs sm:text-sm text-gray-400">
              <span>© 2026 OddsBora</span>
              <span className="hidden sm:inline">•</span>
              <a href="/" className="hover:text-white transition">Main App</a>
              <span className="hidden sm:inline">•</span>
              <span>Admin Access Only</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
