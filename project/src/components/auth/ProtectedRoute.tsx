import React from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { Permission } from '../../types/auth';
import { AlertCircle, Lock } from 'lucide-react';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredPermissions?: string[];
  adminOnly?: boolean;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  requiredPermissions = [],
  adminOnly = false,
}) => {
  const { user, isAuthenticated } = useAuth();

  if (!isAuthenticated || !user) {
    return null; // This will be handled by the main App component
  }

  // Check admin access
  if (adminOnly && user.role !== 'admin') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-red-50 flex items-center justify-center p-6">
        <div className="max-w-md w-full text-center">
          <div className="bg-white rounded-2xl shadow-2xl p-8 border border-red-100">
            <div className="p-4 bg-gradient-to-r from-red-400 to-red-600 rounded-xl w-20 h-20 mx-auto mb-6 flex items-center justify-center">
              <Lock className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900 mb-4">Access Denied</h1>
            <p className="text-gray-600 mb-6">
              You need administrator privileges to access this page.
            </p>
            <div className="p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-3">
              <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
              <p className="text-red-700 text-sm">Contact your administrator for access.</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Check specific permissions
  if (requiredPermissions.length > 0 && user.role !== 'admin') {
    const userPermissionIds = user.permissions.map(p => p.id);
    const hasRequiredPermissions = requiredPermissions.every(permission =>
      userPermissionIds.includes(permission)
    );

    if (!hasRequiredPermissions) {
      return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-yellow-50 flex items-center justify-center p-6">
          <div className="max-w-md w-full text-center">
            <div className="bg-white rounded-2xl shadow-2xl p-8 border border-yellow-100">
              <div className="p-4 bg-gradient-to-r from-yellow-400 to-yellow-600 rounded-xl w-20 h-20 mx-auto mb-6 flex items-center justify-center">
                <Lock className="w-10 h-10 text-white" />
              </div>
              <h1 className="text-2xl font-bold text-gray-900 mb-4">Insufficient Permissions</h1>
              <p className="text-gray-600 mb-6">
                You don't have the required permissions to access this module.
              </p>
              <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                <p className="text-yellow-700 text-sm font-medium mb-2">Required Permissions:</p>
                <ul className="text-yellow-600 text-sm space-y-1">
                  {requiredPermissions.map(permission => (
                    <li key={permission} className="flex items-center gap-2">
                      <div className="w-1.5 h-1.5 bg-yellow-500 rounded-full"></div>
                      {permission}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      );
    }
  }

  return <>{children}</>;
};