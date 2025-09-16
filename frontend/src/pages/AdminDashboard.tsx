import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AdminNavbar from '@/components/AdminNavbar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  getDashboardStatistics, 
  getDashboardResponses,
  type DashboardStatistics,
  type DashboardResponse
} from '@/utils/api';
import { useToast } from '@/hooks/use-toast';

const AdminDashboard = () => {
  const [stats, setStats] = useState<DashboardStatistics | null>(null);
  const [responses, setResponses] = useState<DashboardResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    // Check if admin is logged in
    const adminData = localStorage.getItem('admin');
    if (!adminData) {
      navigate('/admin/login');
      return;
    }

    fetchData();
  }, [navigate, fetchData]);

  const fetchData = useCallback(async () => {
    try {
      const [statsData, responsesData] = await Promise.all([
        getDashboardStatistics(),
        getDashboardResponses(1, 10) // Get first 10 responses
      ]);
      
      setStats(statsData);
      setResponses(responsesData.responses);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to fetch dashboard data",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }, [setStats, setResponses, toast]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900"></div>
      </div>
    );
  }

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
              className="block py-2 px-4 text-blue-600 bg-blue-50 border-l-4 border-blue-600"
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
              className="block py-2 px-4 text-gray-600 hover:bg-gray-50"
            >
              Admin Management
            </Link>
          </nav>
        </div>

        {/* Main Content */}
        <div className="flex-1 p-6">
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-gray-800">Dashboard Overview</h1>
            <p className="text-gray-600">Welcome to the stress analysis admin dashboard</p>
          </div>

          {/* Stats Cards */}
          {stats && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <Card>
                <CardHeader>
                  <CardTitle>Total Responses</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold">{stats.total_responses}</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Unique Users</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold">{stats.unique_users}</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Responses with Email</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold">{stats.responses_with_email}</p>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Recent Responses */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Responses</CardTitle>
              <CardDescription>Latest stress assessment submissions</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {responses.map((response) => (
                  <div key={response.session_id} className="border rounded-lg p-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-medium">{response.user_email || 'Anonymous'}</h3>
                        <p className="text-sm text-gray-500">{new Date(response.timestamp).toLocaleString()}</p>
                      </div>
                      <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
                        {response.category_string}
                      </span>
                    </div>
                    <div className="mt-2 flex justify-between items-center">
                      <span className="font-medium">Score: {response.total_score}</span>
                      <Button variant="outline" size="sm">
                        View Details
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;