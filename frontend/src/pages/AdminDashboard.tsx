import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import AdminNavbar from '@/components/AdminNavbar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  getDashboardStatistics, 
  getDashboardResponses,
  getResponseDetails,
  exportResults,
  downloadFile,
  type DashboardStatistics,
  type DashboardResponse,
  type ResponseDetails
} from '@/utils/api';
import { useToast } from '@/hooks/use-toast';
import StressResults from '@/components/StressResults';
import ChangePasswordForm from '@/components/ChangePasswordForm';
import { QuestionResponse } from '@/utils/api';

const AdminDashboard = () => {
  const { sessionId: urlSessionId } = useParams<{ sessionId?: string }>();
  const [stats, setStats] = useState<DashboardStatistics | null>(null);
  const [responses, setResponses] = useState<DashboardResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewingDetails, setViewingDetails] = useState<boolean>(false);
  const [detailedResponse, setDetailedResponse] = useState<ResponseDetails | null>(null);
  const [detailLoading, setDetailLoading] = useState<boolean>(false);
  const [showChangePassword, setShowChangePassword] = useState<boolean>(false);
  const navigate = useNavigate();
  const { toast } = useToast();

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

  useEffect(() => {
    // Check if admin is logged in
    const adminData = localStorage.getItem('admin');
    if (!adminData) {
      navigate('/admin/login');
      return;
    }

    fetchData();
  }, [navigate, fetchData]);

  // Combined useEffect to handle both URL changes and view state
  useEffect(() => {
    if (urlSessionId) {
      // If we have a session ID in URL, fetch the detailed response
      const fetchDetailedResponse = async () => {
        setDetailLoading(true);
        try {
          const details = await getResponseDetails(urlSessionId);
          console.log('Received details:', details);
          setDetailedResponse(details);
          setViewingDetails(true);
        } catch (error) {
          console.error('Error fetching response details:', error);
          toast({
            title: "Error",
            description: "Failed to fetch response details",
            variant: "destructive",
          });
          // Navigate back to dashboard if fetch fails
          navigate('/admin/dashboard');
        } finally {
          setDetailLoading(false);
        }
      };
      
      fetchDetailedResponse();
    } else if (viewingDetails) {
      // If we were viewing details but no session ID, reset the view
      setViewingDetails(false);
      setDetailedResponse(null);
    }
  }, [urlSessionId, navigate, toast, viewingDetails]);

  const handleDownloadPDF = async () => {
    if (!detailedResponse) return;
    
    try {
      const blob = await exportResults(detailedResponse.session_id, 'pdf');
      downloadFile(blob, `stress-analysis-${detailedResponse.session_id}.pdf`);
      toast({
        title: "Download Complete",
        description: "PDF report downloaded successfully",
      });
    } catch (error) {
      toast({
        title: "Download Failed",
        description: "Failed to download PDF report",
        variant: "destructive",
      });
    }
  };

  const handleDownloadCSV = async () => {
    if (!detailedResponse) return;
    
    try {
      const blob = await exportResults(detailedResponse.session_id, 'csv');
      downloadFile(blob, `stress-analysis-${detailedResponse.session_id}.csv`);
      toast({
        title: "Download Complete",
        description: "CSV report downloaded successfully",
      });
    } catch (error) {
      toast({
        title: "Download Failed",
        description: "Failed to download CSV report",
        variant: "destructive",
      });
    }
  };

  const handlePasswordChanged = () => {
    setShowChangePassword(false);
    toast({
      title: "Password Updated",
      description: "Your password has been successfully changed",
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  if (viewingDetails && detailLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading response details...</p>
        </div>
      </div>
    );
  }

  if (viewingDetails && detailedResponse) {
    // Show detailed results view
    return (
      <div className="min-h-screen bg-gray-50">
        <AdminNavbar />
        <div className="container mx-auto px-4 py-8">
          <div className="mb-6 flex items-center">
            <Button onClick={() => navigate('/admin/dashboard')} variant="outline">
              ← Back to Dashboard
            </Button>
            {detailedResponse && (
              <div className="ml-4">
                <h2 className="text-xl font-bold text-gray-800">User Response Details</h2>
                <p className="text-gray-600">
                  Session ID: {detailedResponse.session_id}
                  {detailedResponse.user_email && (
                    <span className="ml-4">User: {detailedResponse.user_email}</span>
                  )}
                </p>
              </div>
            )}
          </div>
          <StressResults
            responses={detailedResponse.responses}
            analysis={detailedResponse}
            onStartOver={() => navigate('/admin/dashboard')}
            onDownloadPDF={handleDownloadPDF}
            onDownloadCSV={handleDownloadCSV}
          />
        </div>
      </div>
    );
  }

  if (showChangePassword) {
    return (
      <div className="min-h-screen bg-gray-50">
        <AdminNavbar />
        <div className="container mx-auto px-4 py-8">
          <div className="mb-6 flex items-center">
            <Button onClick={() => setShowChangePassword(false)} variant="outline">
              ← Back to Dashboard
            </Button>
            <h1 className="text-2xl font-bold text-gray-800 ml-4">Change Password</h1>
          </div>
          <ChangePasswordForm onPasswordChanged={handlePasswordChanged} />
        </div>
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
            <button
              onClick={() => setShowChangePassword(true)}
              className="w-full text-left block py-2 px-4 text-gray-600 hover:bg-gray-50"
            >
              Change Password
            </button>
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
                  <div key={response.session_id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-medium">
                          {response.user_email || 'Anonymous'}
                          {!response.user_email && (
                            <span className="text-xs text-red-500 ml-2">(No email provided)</span>
                          )}
                        </h3>
                        <p className="text-xs text-gray-500 font-mono">
                          Session: {response.session_id}
                        </p>
                        <p className="text-sm text-gray-500">{new Date(response.timestamp).toLocaleString()}</p>
                      </div>
                      <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
                        {response.category_string}
                      </span>
                    </div>
                    <div className="mt-2 flex justify-between items-center">
                      <span className="font-medium">Score: {response.total_score}</span>
                      <Button 
                        variant="outline" 
                        size="sm" 
                        onClick={() => navigate(`/admin/dashboard/${response.session_id}`)}
                      >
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