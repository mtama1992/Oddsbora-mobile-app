import { Bell, User } from 'lucide-react';

interface HeaderProps {
  onLoginClick: () => void;
  onRegisterClick?: () => void;
  loggedInUser?: any | null;
  onLogout?: () => void;
}

export function Header({ onLoginClick }: HeaderProps) {
  return (
    <header className="bg-black text-white sticky top-0 z-50 shadow-lg border-b-2 border-green-900">
      <div className="px-4 py-3">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <div className="flex-1">
            <h1 className="text-xl font-bold tracking-wide">OddsBora</h1>
            <p className="text-xs text-green-100"></p>
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-1">
            <button
              className="p-2 hover:bg-white/10 rounded-lg transition relative"
              aria-label="Notifications"
            >
              <Bell className="w-5 h-5" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
            </button>
            <button
              onClick={onLoginClick}
              className="p-2 hover:bg-white/10 rounded-lg transition"
              aria-label="Account"
              title="Login / Register"
            >
              <User className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}