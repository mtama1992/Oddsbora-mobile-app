import { Bell, LogIn, UserPlus, Shield, LogOut, User } from 'lucide-react';

interface HeaderProps {
  loggedInUser?: { phoneNumber: string; name?: string; email?: string } | null;
  onLoginClick: () => void;
  onRegisterClick?: () => void;
  onAdminClick?: () => void;
  onLogout?: () => void;
}

export function Header({ loggedInUser, onLoginClick, onRegisterClick, onAdminClick, onLogout }: HeaderProps) {
  return (
    <header className="bg-gradient-to-r from-green-600 to-green-700 text-white sticky top-0 z-50 shadow-lg">
      <div className="px-4 py-3">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <div className="flex-1">
            <h1 className="text-xl font-bold tracking-wide">OddBora</h1>
            <p className="text-xs text-green-100">Ushindi Kila Sehemu</p>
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
              onClick={onAdminClick}
              className="p-2 hover:bg-white/10 rounded-lg transition"
              aria-label="Admin"
              title="Admin Panel"
            >
              <Shield className="w-5 h-5" />
            </button>
            {loggedInUser ? (
              <>
                <div className="flex items-center gap-2 px-2">
                  <User className="w-5 h-5" />
                  <span className="text-sm font-semibold">{loggedInUser.name || loggedInUser.phoneNumber}</span>
                </div>
                <button
                  onClick={onLogout}
                  className="p-2 hover:bg-white/10 rounded-lg transition"
                  aria-label="Logout"
                  title="Logout"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={onLoginClick}
                  className="p-2 hover:bg-white/10 rounded-lg transition"
                  aria-label="Login"
                  title="Login"
                >
                  <LogIn className="w-5 h-5" />
                </button>
                <button
                  onClick={onRegisterClick}
                  className="p-2 hover:bg-white/10 rounded-lg transition"
                  aria-label="Register"
                  title="Register"
                >
                  <UserPlus className="w-5 h-5" />
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}