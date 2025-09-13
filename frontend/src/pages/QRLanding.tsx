import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { Copy, Check } from 'lucide-react';
import PublicNavbar from '@/components/PublicNavbar';

const QRLanding = () => {
  const [copied, setCopied] = useState(false);
  const formUrl = `${window.location.origin}/form`;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(formUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <PublicNavbar />
      
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-800 mb-6">
            Stress Analysis Assessment
          </h1>
          
          <p className="text-lg text-gray-600 mb-10 max-w-2xl mx-auto">
            Scan the QR code below or use the link to start your stress assessment.
            This assessment helps us understand your stress levels and provide personalized recommendations.
          </p>
          
          <div className="mb-12">
            <div className="bg-white p-6 rounded-xl shadow-lg inline-block">
              {/* Full-size QR Code */}
              <div className="bg-gray-200 border-2 border-dashed rounded-xl w-80 h-80 flex items-center justify-center mx-auto">
                <div className="text-center">
                  <div className="bg-black w-64 h-64 mx-auto flex items-center justify-center">
                    <div className="grid grid-cols-8 gap-1 w-48 h-48">
                      {/* QR Code Pattern */}
                      {Array.from({ length: 64 }).map((_, i) => (
                        <div 
                          key={i} 
                          className={`rounded-sm ${
                            Math.random() > 0.5 ? 'bg-black' : 'bg-white'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                  <p className="mt-4 text-gray-600">QR Code for Assessment</p>
                </div>
              </div>
            </div>
          </div>
          
          {/* Copyable Link */}
          <div className="bg-white rounded-lg shadow-md p-6 max-w-2xl mx-auto mb-12">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Access the Assessment</h2>
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1 bg-gray-100 p-3 rounded-lg font-mono text-sm break-all">
                {formUrl}
              </div>
              <Button 
                onClick={copyToClipboard}
                className="flex items-center gap-2 whitespace-nowrap"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4" />
                    Copied!
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    Copy Link
                  </>
                )}
              </Button>
            </div>
          </div>
          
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