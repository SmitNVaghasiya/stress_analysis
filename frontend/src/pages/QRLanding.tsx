import React, { useState, useEffect } from 'react';
import { Copy, Check } from 'lucide-react';

const Button = ({ onClick, className, children, size = "default" }) => (
  <button 
    onClick={onClick} 
    className={`px-4 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors flex items-center justify-center ${className}`}
  >
    {children}
  </button>
);

const QRLanding = () => {
  const [copied, setCopied] = useState(false);
  const [qrCodeUrl, setQrCodeUrl] = useState('');
  const formUrl = `${window.location.origin}/form`;

  useEffect(() => {
    // Generate QR code using QR Server API (free service)
    const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=320x320&data=${encodeURIComponent(formUrl)}`;
    setQrCodeUrl(qrUrl);
  }, [formUrl]);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(formUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Navigation */}
      <nav className="bg-white shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <h1 className="text-xl font-bold text-blue-600">Stress Analysis</h1>
            <div className="flex space-x-4">
              <button className="text-gray-600 hover:text-blue-600">QR Code</button>
              <button className="text-gray-600 hover:text-blue-600">Assessment Form</button>
              <button className="text-gray-600 hover:text-blue-600">Dashboard</button>
              <button className="text-gray-600 hover:text-blue-600">Logout</button>
            </div>
          </div>
        </div>
      </nav>
      
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-800 mb-6">
            Stress Analysis Assessment
          </h1>
          
          <p className="text-lg text-gray-600 mb-10 max-w-2xl mx-auto">
            Scan the QR code below or use the link to start your stress assessment.
          </p>
          
          <div className="mb-12">
            <div className="bg-white p-6 rounded-xl shadow-lg inline-block">
              {/* Real QR Code */}
              <div className="bg-gray-50 border-2 border-gray-200 rounded-xl p-4 flex flex-col items-center justify-center">
                {qrCodeUrl ? (
                  <img 
                    src={qrCodeUrl} 
                    alt="QR Code for Assessment" 
                    className="w-80 h-80 object-contain"
                    onError={(e) => {
                      // Properly type the event target as an HTMLImageElement
                      const target = e.target as HTMLImageElement;
                      // Hide the image
                      target.style.display = 'none';
                      // Show the fallback div (next sibling)
                      if (target.nextSibling) {
                        const sibling = target.nextSibling as HTMLElement;
                        sibling.style.display = 'flex';
                      }
                    }}
                  />
                ) : (
                  <div className="w-80 h-80 flex items-center justify-center bg-gray-100 rounded-lg">
                    <span className="text-gray-500">Loading QR Code...</span>
                  </div>
                )}
                
                {/* Fallback display (hidden by default) */}
                <div className="w-80 h-80 bg-gray-100 rounded-lg items-center justify-center text-center p-4 hidden">
                  <div className="text-sm text-gray-600 mb-4">QR Code Service Unavailable</div>
                  <div className="text-xs break-all bg-white p-2 rounded border">
                    {formUrl}
                  </div>
                </div>
                
                {/* Fixed URL display with proper responsive layout */}
                <div className="mt-4 w-full max-w-md">
                  <div className="flex items-center gap-2 bg-gray-100 p-3 rounded-lg">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-mono text-gray-800 truncate" title={formUrl}>
                        {formUrl}
                      </p>
                    </div>
                    <Button 
                      onClick={copyToClipboard}
                      className="flex-shrink-0 px-3 py-2 text-sm"
                    >
                      {copied ? (
                        <>
                          <Check className="w-4 h-4 mr-1" />
                          Copied!
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4 mr-1" />
                          Copy
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          {/* Alternative Access Section */}
          {/* <div className="bg-white rounded-lg shadow-md p-6 max-w-2xl mx-auto mb-12">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Alternative Access</h2>
            <div className="flex items-center gap-3 bg-gray-100 p-3 rounded-lg">
              <div className="flex-1 min-w-0">
                <div className="font-mono text-sm text-gray-800 truncate" title={formUrl}>
                  {formUrl}
                </div>
              </div>
              <Button 
                onClick={copyToClipboard}
                className="flex-shrink-0"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4 mr-2" />
                    Copied!
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 mr-2" />
                    Copy Link
                  </>
                )}
              </Button>
            </div>
          </div> */}
          
          <div className="bg-white rounded-lg shadow-md p-6 max-w-2xl mx-auto">
            <h2 className="text-2xl font-semibold text-gray-800 mb-4">About This Assessment</h2>
            <ul className="text-left text-gray-600 space-y-2">
              <li className="flex items-start">
                <span className="text-green-500 mr-2">✓</span>
                <span>87 comprehensive questions about your stress levels and lifestyle</span>
              </li>
              <li className="flex items-start">
                <span className="text-green-500 mr-2">✓</span>
                <span>AI-powered analysis for personalized recommendations</span>
              </li>
              <li className="flex items-start">
                <span className="text-green-500 mr-2">✓</span>
                <span>Completely anonymous - no personal identification required</span>
              </li>
              <li className="flex items-start">
                <span className="text-green-500 mr-2">✓</span>
                <span>Takes approximately 10-15 minutes to complete</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QRLanding;