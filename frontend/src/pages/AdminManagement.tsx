import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AdminNavbar from '@/components/AdminNavbar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  createAdmins,
  listAdmins,
  type AdminResponse
} from '@/utils/api';
import { useToast } from '@/hooks/use-toast';

const AdminManagement = () => {
  const [emails, setEmails] = useState('');
  const [permissionLevel, setPermissionLevel] = useState<'read-only' | 'full-access'>('read-only');
  const [admins, setAdmins] = useState<AdminResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    // Check if admin is logged in
    const adminData = localStorage.getItem('admin');
    if (!adminData) {
      navigate('/admin/login');
      return;
    }

    fetchAdmins();
  }, [navigate, fetchAdmins]);

  const fetchAdmins = useCallback(async () => {
    try {
      const response = await listAdmins();
      setAdmins(response.admins);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to fetch admins",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }, [setAdmins, toast, setLoading]);

  const handleCreateAdmins = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);

    try {
      // Split emails by comma or newline and filter out empty strings
      const emailList = emails
        .split(/[,;\n]/)
        .map(email => email.trim())
        .filter(email => email.length > 0);

      if (emailList.length === 0) {
        toast({
          title: "Error",
          description: "Please enter at least one email address",
          variant: "destructive",
        });
        return;
      }

      const response = await createAdmins({
        emails: emailList,
        permission_level: permissionLevel
      });

      toast({
        title: "Success",
        description: response.message,
      });

      // Show passwords in a separate toast if they exist
      if (response.admins && response.admins.length > 0) {
        const passwordInfo = response.admins
          .filter(admin => admin.password)
          .map(admin => `${admin.email}: ${admin.password}`)
          .join('\n\n');
        
        if (passwordInfo) {
          toast({
            title: "Generated Passwords",
            description: `Please save these passwords securely:\n\n${passwordInfo}`,
            duration: 15000, // Show for 15 seconds
          });
        }
      }

      // Clear form
      setEmails('');
      setPermissionLevel('read-only');

      // Refresh admin list
      fetchAdmins();
    } catch (error: unknown) {
      toast({
        title: "Error",
        description: (error as Error).message || "Failed to create admins",
        variant: "destructive",
      });
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <AdminNavbar />
      
      <div className="flex">
        {/* Sidebar */}
        <div className="w-64 bg-white shadow-md h-screen sticky top-0">
          <div className="p-4">
            <h2 className="text-lg font-semibold text-gray-800">Admin Dashboard</h2>
          </div>
          <nav className="mt-4">
            <Link 
              to="/admin/dashboard" 
              className="block py-2 px-4 text-gray-600 hover:bg-gray-50"
            >
              Dashboard
            </Link>
            <Link 
              to="/admin/responses" 
              className="block py-2 px-4 text-gray-600 hover:bg-gray-50"
            >
              All Responses
            </Link>
            <Link 
              to="/admin/admins" 
              className="block py-2 px-4 text-blue-600 bg-blue-50 border-l-4 border-blue-600"
            >
              Admin Management
            </Link>
          </nav>
        </div>

        {/* Main Content */}
        <div className="flex-1 p-6">
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-gray-800">Admin Management</h1>
            <p className="text-gray-600">Create and manage admin accounts</p>
          </div>

          {/* Create Admin Form */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Create New Admins</CardTitle>
              <CardDescription>
                Enter email addresses and select permission level to create new admin accounts
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleCreateAdmins} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="emails">Email Addresses</Label>
                  <textarea
                    id="emails"
                    value={emails}
                    onChange={(e) => setEmails(e.target.value)}
                    placeholder="Enter email addresses (separated by commas, semicolons, or new lines)"
                    className="w-full h-32 p-2 border rounded-md"
                    required
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="permission">Permission Level</Label>
                  <Select 
                    value={permissionLevel} 
                    onValueChange={(value: 'read-only' | 'full-access') => setPermissionLevel(value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select permission level" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="read-only">Read Only</SelectItem>
                      <SelectItem value="full-access">Full Access</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <Button type="submit" disabled={creating}>
                  {creating ? "Creating..." : "Create Admins"}
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Admin List */}
          <Card>
            <CardHeader>
              <CardTitle>Existing Admins</CardTitle>
              <CardDescription>
                List of all admin accounts in the system
              </CardDescription>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="flex justify-center p-4">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
                </div>
              ) : (
                <div className="space-y-4">
                  {admins.map((admin) => (
                    <div key={admin.id} className="border rounded-lg p-4">
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="font-medium">{admin.email}</h3>
                          <p className="text-sm text-gray-500">
                            Created: {new Date(admin.created_at).toLocaleString()}
                          </p>
                        </div>
                        <span className={`px-2 py-1 rounded-full text-sm ${
                          admin.permission_level === 'full-access' 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-blue-100 text-blue-800'
                        }`}>
                          {admin.permission_level}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default AdminManagement;