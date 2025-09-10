import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate, useLocation } from 'react-router-dom';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Stethoscope, LogOut, User, Shield } from 'lucide-react';

const Layout = ({ children }) => {
  const { user, logout, isAdmin, isPatient } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getNavigationItems = () => {
    if (!user) return [];
    
    if (isAdmin) {
      return [
        { label: 'Dashboard', path: '/admin/dashboard' },
        { label: 'All Submissions', path: '/admin/submissions' }
      ];
    }
    
    if (isPatient) {
      return [
        { label: 'Dashboard', path: '/patient/dashboard' },
        { label: 'My Submissions', path: '/patient/submissions' }
      ];
    }
    
    return [];
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation Header */}
      <nav className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <div className="flex-shrink-0 flex items-center">
                <Stethoscope className="h-8 w-8 text-primary mr-2" />
                <span className="text-xl font-bold text-gray-900">
                  Dental Screening Reports
                </span>
              </div>
            </div>
            
            {user && (
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  <div className="flex items-center space-x-2">
                    {isAdmin ? (
                      <Shield className="h-4 w-4 text-blue-600" />
                    ) : (
                      <User className="h-4 w-4 text-green-600" />
                    )}
                    <span className="text-sm font-medium text-gray-700">
                      {user.name}
                    </span>
                    <Badge variant={isAdmin ? "info" : "success"}>
                      {user.role}
                    </Badge>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  {getNavigationItems().map((item) => (
                    <Button
                      key={item.path}
                      variant={location.pathname === item.path ? "default" : "ghost"}
                      size="sm"
                      onClick={() => navigate(item.path)}
                    >
                      {item.label}
                    </Button>
                  ))}
                  
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleLogout}
                    className="ml-2"
                  >
                    <LogOut className="h-4 w-4 mr-1" />
                    Logout
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </nav>
      
      {/* Main Content */}
      <main className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        {children}
      </main>
    </div>
  );
};

export default Layout;
