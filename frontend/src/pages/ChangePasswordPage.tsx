import React from 'react';
import { useNavigate } from 'react-router-dom';
import AdminSidebar from '@/components/AdminSidebar';
import ChangePasswordForm from '@/components/ChangePasswordForm';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';

const ChangePasswordPage = () => {
  const navigate = useNavigate();
  const { toast } = useToast();

  const handlePasswordChanged = () => {
    toast({
      title: "Password Updated",
      description: "Your password has been successfully changed",
    });
    // Optionally navigate back to dashboard after password change
    // navigate('/admin/dashboard');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="flex">
        <AdminSidebar />
        <div className="flex-1 p-6">
          <div className="mb-6 flex items-center">
            {/* <h1 className="text-2xl font-bold text-gray-800 ml-4">Change Password</h1> */}
          </div>
          <div className="max-w-md">
            <ChangePasswordForm onPasswordChanged={handlePasswordChanged} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChangePasswordPage;