import React, { useState } from 'react';
import { CheckCircle, Circle, ExternalLink, Copy, Check } from 'lucide-react';
import Button from '../common/Button';

const SetupGuide: React.FC = () => {
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  const [copiedText, setCopiedText] = useState<string | null>(null);

  const toggleStep = (stepNumber: number) => {
    setCompletedSteps(prev => 
      prev.includes(stepNumber) 
        ? prev.filter(s => s !== stepNumber)
        : [...prev, stepNumber]
    );
  };

  const copyToClipboard = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedText(label);
      setTimeout(() => setCopiedText(null), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const steps = [
    {
      id: 1,
      title: "Create Google Cloud Project",
      description: "Set up your Google Cloud Console project",
      action: "Go to Google Cloud Console",
      url: "https://console.cloud.google.com/",
      details: [
        "Create a new project or select existing",
        "Name it 'Novus Academy AI' or similar",
        "Note your project ID for reference"
      ]
    },
    {
      id: 2,
      title: "Enable Required APIs",
      description: "Enable Google Identity and Google+ APIs",
      action: "Enable APIs",
      url: "https://console.cloud.google.com/apis/library",
      details: [
        "Search for 'Google Identity API' and enable",
        "Search for 'Google+ API' and enable",
        "Wait for APIs to be fully enabled"
      ]
    },
    {
      id: 3,
      title: "Create OAuth 2.0 Credentials",
      description: "Generate your Client ID and Secret",
      action: "Create Credentials",
      url: "https://console.cloud.google.com/apis/credentials",
      details: [
        "Click 'Create Credentials' → 'OAuth 2.0 Client IDs'",
        "Application type: 'Web application'",
        "Name: 'Novus Academy AI'"
      ]
    },
    {
      id: 4,
      title: "Configure Redirect URIs",
      description: "Add the authorized redirect URIs",
      copyText: "https://tberlaovjgcjaxrlgztg.supabase.co/auth/v1/callback",
      details: [
        "Add the callback URL exactly as shown",
        "Also add: http://localhost:3000/auth/callback",
        "Save the configuration"
      ]
    },
    {
      id: 5,
      title: "Configure Supabase",
      description: "Enable Google provider in Supabase",
      action: "Open Supabase Dashboard",
      url: "https://supabase.com/dashboard/project/tberlaovjgcjaxrlgztg",
      details: [
        "Go to Authentication → Providers",
        "Find 'Google' and toggle to enabled",
        "Paste your Client ID and Client Secret",
        "Click Save"
      ]
    },
    {
      id: 6,
      title: "Setup OAuth Consent Screen",
      description: "Configure the user consent experience",
      action: "Configure Consent Screen",
      url: "https://console.cloud.google.com/apis/credentials/consent",
      details: [
        "Choose 'External' user type",
        "App name: 'Novus Academy AI'",
        "Add your email as support contact",
        "Add scopes: email, profile"
      ]
    }
  ];

  const allStepsCompleted = completedSteps.length === steps.length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-4">
            🚀 Google OAuth Setup Guide
          </h1>
          <p className="text-gray-300 text-lg">
            Complete these steps to enable Google Sign-in for Novus Academy AI
          </p>
          <div className="mt-4 flex items-center justify-center space-x-2">
            <div className="w-32 bg-gray-700 rounded-full h-2">
              <div 
                className="bg-gradient-to-r from-blue-500 to-green-500 h-2 rounded-full transition-all duration-500"
                style={{ width: `${(completedSteps.length / steps.length) * 100}%` }}
              ></div>
            </div>
            <span className="text-white font-medium">
              {completedSteps.length}/{steps.length}
            </span>
          </div>
        </div>

        {/* Steps */}
        <div className="space-y-6">
          {steps.map((step) => {
            const isCompleted = completedSteps.includes(step.id);
            
            return (
              <div
                key={step.id}
                className={`bg-white/10 backdrop-blur-sm rounded-2xl p-6 border transition-all duration-300 ${
                  isCompleted 
                    ? 'border-green-500/50 bg-green-500/10' 
                    : 'border-white/20 hover:border-white/30'
                }`}
              >
                <div className="flex items-start space-x-4">
                  <button
                    onClick={() => toggleStep(step.id)}
                    className={`mt-1 transition-colors ${
                      isCompleted ? 'text-green-400' : 'text-gray-400 hover:text-white'
                    }`}
                  >
                    {isCompleted ? (
                      <CheckCircle className="w-6 h-6" />
                    ) : (
                      <Circle className="w-6 h-6" />
                    )}
                  </button>
                  
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className={`text-xl font-semibold ${
                        isCompleted ? 'text-green-300' : 'text-white'
                      }`}>
                        Step {step.id}: {step.title}
                      </h3>
                      
                      <div className="flex items-center space-x-2">
                        {step.copyText && (
                          <Button
                            onClick={() => copyToClipboard(step.copyText!, `step-${step.id}`)}
                            variant="ghost"
                            size="sm"
                            className="text-blue-400 hover:text-blue-300"
                          >
                            {copiedText === `step-${step.id}` ? (
                              <Check className="w-4 h-4" />
                            ) : (
                              <Copy className="w-4 h-4" />
                            )}
                          </Button>
                        )}
                        
                        {step.url && (
                          <Button
                            onClick={() => window.open(step.url, '_blank')}
                            variant="ghost"
                            size="sm"
                            className="text-blue-400 hover:text-blue-300"
                          >
                            <ExternalLink className="w-4 h-4 mr-1" />
                            {step.action}
                          </Button>
                        )}
                      </div>
                    </div>
                    
                    <p className="text-gray-300 mb-3">{step.description}</p>
                    
                    {step.copyText && (
                      <div className="bg-black/30 rounded-lg p-3 mb-3">
                        <code className="text-green-400 text-sm break-all">
                          {step.copyText}
                        </code>
                      </div>
                    )}
                    
                    <ul className="space-y-1">
                      {step.details.map((detail, index) => (
                        <li key={index} className="text-gray-400 text-sm flex items-center">
                          <span className="w-1.5 h-1.5 bg-blue-400 rounded-full mr-2 flex-shrink-0"></span>
                          {detail}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Success Message */}
        {allStepsCompleted && (
          <div className="mt-8 bg-gradient-to-r from-green-500/20 to-blue-500/20 border border-green-500/30 rounded-2xl p-6 text-center">
            <div className="text-4xl mb-4">🎉</div>
            <h2 className="text-2xl font-bold text-white mb-2">
              Setup Complete!
            </h2>
            <p className="text-gray-300 mb-4">
              Your Google OAuth integration is ready. Users can now sign in with Google!
            </p>
            <Button
              onClick={() => window.location.href = '/'}
              variant="primary"
              className="bg-gradient-to-r from-green-500 to-blue-500 hover:from-green-600 hover:to-blue-600"
            >
              Test Your Setup →
            </Button>
          </div>
        )}

        {/* Help Section */}
        <div className="mt-8 bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10">
          <h3 className="text-lg font-semibold text-white mb-3">
            🆘 Need Help?
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <h4 className="text-blue-400 font-medium mb-1">Common Issues:</h4>
              <ul className="text-gray-400 space-y-1">
                <li>• redirect_uri_mismatch: Check exact URL match</li>
                <li>• OAuth client not found: Verify credentials in Supabase</li>
                <li>• Access blocked: Complete consent screen setup</li>
              </ul>
            </div>
            <div>
              <h4 className="text-green-400 font-medium mb-1">Quick Links:</h4>
              <ul className="text-gray-400 space-y-1">
                <li>• <a href="https://console.cloud.google.com" target="_blank" className="text-blue-400 hover:underline">Google Cloud Console</a></li>
                <li>• <a href="https://supabase.com/dashboard" target="_blank" className="text-blue-400 hover:underline">Supabase Dashboard</a></li>
                <li>• <a href="/test-oauth" className="text-blue-400 hover:underline">Test OAuth Setup</a></li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SetupGuide;