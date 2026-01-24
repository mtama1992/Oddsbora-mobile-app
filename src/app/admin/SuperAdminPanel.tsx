import { useState, useEffect } from 'react';
import { UserPlus, Shield, Trash2, Eye, EyeOff, CheckCircle, XCircle, Users } from 'lucide-react';
import { Button } from '@/app/components/ui/button';

interface AdminUser {
  username: string;
  password: string;
  phoneNumber: string;
  role: 'super-admin' | 'admin';
  createdAt: string;
  createdBy?: string;
}

export function SuperAdminPanel() {
  const [adminUsers, setAdminUsers] = useState<AdminUser[]>([]);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newUser, setNewUser] = useState({
    username: '',
    password: '',
    phoneNumber: '',
    role: 'admin' as 'super-admin' | 'admin',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [currentUserRole, setCurrentUserRole] = useState<string>('');

  useEffect(() => {
    loadAdminUsers();
    const role = localStorage.getItem('adminRole') || '';
    setCurrentUserRole(role);
  }, []);

  const loadAdminUsers = () => {
    try {
      const users = localStorage.getItem('adminUsers');
      if (users) {
        setAdminUsers(JSON.parse(users));
      }
    } catch (error) {
      console.error('Error loading admin users:', error);
    }
  };

  const saveAdminUsers = (users: AdminUser[]) => {
    localStorage.setItem('adminUsers', JSON.stringify(users));
    setAdminUsers(users);
  };

  const validatePassword = (password: string): boolean => {
    // At least 8 characters, 1 uppercase, 1 lowercase, 1 number, 1 special char
    const regex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
    return regex.test(password);
  };

  const validatePhoneNumber = (phone: string): boolean => {
    // Tanzanian phone number format
    const regex = /^\+255[67]\d{8}$/;
    return regex.test(phone);
  };

  const handleCreateAdmin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    // Validation
    if (!newUser.username || newUser.username.length < 4) {
      setError('Username must be at least 4 characters long');
      return;
    }

    if (!validatePassword(newUser.password)) {
      setError('Password must be at least 8 characters with uppercase, lowercase, number, and special character');
      return;
    }

    if (!validatePhoneNumber(newUser.phoneNumber)) {
      setError('Phone number must be in format: +255XXXXXXXXX');
      return;
    }

    // Check if username already exists
    const exists = adminUsers.some(u => u.username === newUser.username);
    if (exists) {
      setError('Username already exists');
      return;
    }

    // Create new admin user
    const currentUsername = localStorage.getItem('adminUsername') || 'system';
    const newAdminUser: AdminUser = {
      ...newUser,
      createdAt: new Date().toISOString(),
      createdBy: currentUsername,
    };

    const updatedUsers = [...adminUsers, newAdminUser];
    saveAdminUsers(updatedUsers);

    setSuccess(`Admin user "${newUser.username}" created successfully!`);
    setNewUser({
      username: '',
      password: '',
      phoneNumber: '',
      role: 'admin',
    });
    setShowCreateForm(false);

    // Clear success message after 5 seconds
    setTimeout(() => setSuccess(''), 5000);
  };

  const handleDeleteAdmin = (username: string) => {
    if (username === 'superadmin') {
      setError('Cannot delete the default super admin');
      setTimeout(() => setError(''), 3000);
      return;
    }

    if (window.confirm(`Are you sure you want to delete admin user "${username}"?`)) {
      const updatedUsers = adminUsers.filter(u => u.username !== username);
      saveAdminUsers(updatedUsers);
      setSuccess(`Admin user "${username}" deleted successfully`);
      setTimeout(() => setSuccess(''), 3000);
    }
  };

  // Only super-admins can access this panel
  if (currentUserRole !== 'super-admin') {
    return (
      <div className="bg-red-900/20 border border-red-600 text-red-400 p-6 rounded-lg">
        <div className="flex items-center gap-3 mb-2">
          <XCircle className="w-6 h-6" />
          <h3 className="text-lg font-bold">Access Denied</h3>
        </div>
        <p>Only Super Admins can access the user management panel.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-purple-600 rounded-lg flex items-center justify-center">
            <Users className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">Super Admin Panel</h2>
            <p className="text-gray-400 text-sm">Manage admin users and permissions</p>
          </div>
        </div>
        <Button
          onClick={() => setShowCreateForm(!showCreateForm)}
          className="bg-green-600 hover:bg-green-700 text-white flex items-center gap-2"
        >
          <UserPlus className="w-4 h-4" />
          <span className="hidden sm:inline">Create Admin</span>
        </Button>
      </div>

      {/* Success Message */}
      {success && (
        <div className="bg-green-900/30 border border-green-600 text-green-400 px-4 py-3 rounded-lg flex items-center gap-2">
          <CheckCircle className="w-5 h-5" />
          <span>{success}</span>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="bg-red-900/30 border border-red-600 text-red-400 px-4 py-3 rounded-lg flex items-center gap-2">
          <XCircle className="w-5 h-5" />
          <span>{error}</span>
        </div>
      )}

      {/* Create Admin Form */}
      {showCreateForm && (
        <div className="bg-gray-800 border border-gray-700 rounded-lg p-4 sm:p-6">
          <h3 className="text-white font-bold text-lg mb-4 flex items-center gap-2">
            <UserPlus className="w-5 h-5" />
            Create New Admin User
          </h3>
          <form onSubmit={handleCreateAdmin} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Username */}
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-300">
                  Username *
                </label>
                <input
                  type="text"
                  value={newUser.username}
                  onChange={(e) => setNewUser({ ...newUser, username: e.target.value })}
                  placeholder="admin123"
                  className="w-full bg-gray-900 border border-gray-700 text-white px-3 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                  required
                  minLength={4}
                />
                <p className="text-xs text-gray-500">Minimum 4 characters</p>
              </div>

              {/* Role */}
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-300">
                  Role *
                </label>
                <select
                  value={newUser.role}
                  onChange={(e) => setNewUser({ ...newUser, role: e.target.value as 'super-admin' | 'admin' })}
                  className="w-full bg-gray-900 border border-gray-700 text-white px-3 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                >
                  <option value="admin">Admin</option>
                  <option value="super-admin">Super Admin</option>
                </select>
                <p className="text-xs text-gray-500">Super admins can create other admins</p>
              </div>
            </div>

            {/* Password */}
            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-300">
                Password *
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={newUser.password}
                  onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                  placeholder="Strong@Pass123"
                  className="w-full bg-gray-900 border border-gray-700 text-white px-3 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 pr-10"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <p className="text-xs text-gray-500">
                Min 8 chars, uppercase, lowercase, number & special char (@$!%*?&)
              </p>
            </div>

            {/* Phone Number */}
            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-300">
                Phone Number (for OTP) *
              </label>
              <input
                type="tel"
                value={newUser.phoneNumber}
                onChange={(e) => setNewUser({ ...newUser, phoneNumber: e.target.value })}
                placeholder="+255712345678"
                className="w-full bg-gray-900 border border-gray-700 text-white px-3 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                required
              />
              <p className="text-xs text-gray-500">Format: +255XXXXXXXXX (Tanzania)</p>
            </div>

            {/* Buttons */}
            <div className="flex gap-3 pt-2">
              <Button
                type="submit"
                className="flex-1 bg-green-600 hover:bg-green-700 text-white"
              >
                <UserPlus className="w-4 h-4 mr-2" />
                Create Admin
              </Button>
              <Button
                type="button"
                onClick={() => {
                  setShowCreateForm(false);
                  setError('');
                }}
                variant="outline"
                className="flex-1 border-gray-700 text-gray-300"
              >
                Cancel
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* Admin Users List */}
      <div className="bg-gray-800 border border-gray-700 rounded-lg overflow-hidden">
        <div className="px-4 sm:px-6 py-4 border-b border-gray-700">
          <h3 className="text-white font-bold text-lg">Admin Users ({adminUsers.length})</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-900/50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase">Username</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase hidden sm:table-cell">Role</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase hidden md:table-cell">Phone</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase hidden lg:table-cell">Created</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-gray-400 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-700">
              {adminUsers.map((user) => (
                <tr key={user.username} className="hover:bg-gray-900/30 transition">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                        user.role === 'super-admin' ? 'bg-purple-600' : 'bg-blue-600'
                      }`}>
                        <Shield className="w-4 h-4 text-white" />
                      </div>
                      <div>
                        <p className="text-white font-semibold text-sm">{user.username}</p>
                        <p className="text-gray-400 text-xs sm:hidden">{user.role}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 hidden sm:table-cell">
                    <span className={`inline-block px-2 py-1 rounded text-xs font-semibold ${
                      user.role === 'super-admin' 
                        ? 'bg-purple-900/30 text-purple-400 border border-purple-600' 
                        : 'bg-blue-900/30 text-blue-400 border border-blue-600'
                    }`}>
                      {user.role === 'super-admin' ? 'Super Admin' : 'Admin'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-400 text-sm hidden md:table-cell">{user.phoneNumber}</td>
                  <td className="px-4 py-3 text-gray-400 text-sm hidden lg:table-cell">
                    {new Date(user.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => handleDeleteAdmin(user.username)}
                      disabled={user.username === 'superadmin'}
                      className={`text-red-400 hover:text-red-300 p-2 rounded transition ${
                        user.username === 'superadmin' ? 'opacity-30 cursor-not-allowed' : ''
                      }`}
                      title={user.username === 'superadmin' ? 'Cannot delete default super admin' : 'Delete user'}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Info Box */}
      <div className="bg-blue-900/20 border border-blue-700/50 text-blue-400 px-4 py-3 rounded-lg text-sm">
        <p className="font-semibold mb-1">ℹ️ Admin Roles:</p>
        <ul className="space-y-1 text-blue-400/80 text-xs">
          <li><strong>Admin:</strong> Can manage predictions, categories, and view messages</li>
          <li><strong>Super Admin:</strong> Can do everything admins can do + create/delete admin users</li>
        </ul>
      </div>
    </div>
  );
}
