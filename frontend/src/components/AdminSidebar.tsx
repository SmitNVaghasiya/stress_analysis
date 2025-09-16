import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';

const AdminSidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    // Remove admin data from localStorage
    localStorage.removeItem('admin');
    // Redirect to login page
    navigate('/admin/login');
  };

  const isActive = (path: string) => {
    return location.pathname === path;
  };

  return (
    <div className="w-64 bg-white shadow-md h-screen sticky top-0">
      <div className="p-4 border-b">
        <h2 className="text-lg font-semibold text-gray-800">Admin Dashboard</h2>
      </div>
      <nav className="mt-4">
        <Link 
          to="/admin/dashboard" 
          className={`block py-2 px-4 ${isActive('/admin/dashboard') ? 'text-blue-600 bg-blue-50 border-l-4 border-blue-600' : 'text-gray-600 hover:bg-gray-50'}`}
        >
          Dashboard
        </Link>
        <Link 
          to="/admin/responses" 
          className={`block py-2 px-4 ${isActive('/admin/responses') ? 'text-blue-600 bg-blue-50 border-l-4 border-blue-600' : 'text-gray-600 hover:bg-gray-50'}`}
        >
          All Responses
        </Link>
        <Link 
          to="/admin/admins" 
          className={`block py-2 px-4 ${isActive('/admin/admins') ? 'text-blue-600 bg-blue-50 border-l-4 border-blue-600' : 'text-gray-600 hover:bg-gray-50'}`}
        >
          Admin Management
        </Link>
        <Link 
          to="/admin/change-password" 
          className={`block py-2 px-4 ${isActive('/admin/change-password') ? 'text-blue-600 bg-blue-50 border-l-4 border-blue-600' : 'text-gray-600 hover:bg-gray-50'}`}
        >
          Change Password
        </Link>
        <Link 
          to="/" 
          className={`block py-2 px-4 ${isActive('/') ? 'text-blue-600 bg-blue-50 border-l-4 border-blue-600' : 'text-gray-600 hover:bg-gray-50'}`}
        >
          QR Code Page
        </Link>
        <Link 
          to="/form" 
          className={`block py-2 px-4 ${isActive('/form') ? 'text-blue-600 bg-blue-50 border-l-4 border-blue-600' : 'text-gray-600 hover:bg-gray-50'}`}
        >
          Assessment Form
        </Link>
        <button
          onClick={handleLogout}
          className="w-full text-left block py-2 px-4 text-gray-600 hover:bg-gray-50"
        >
          Logout
        </button>
      </nav>
    </div>
  );
};

export default AdminSidebar;