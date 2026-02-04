'use client';

import { useState } from 'react';
import { AgentConfiguration } from '@/components/agent/AgentConfiguration';
import AgentChat from '@/components/agent/AgentChat';
import { useAccount } from 'wagmi';

export default function AgentPage() {
  const { address } = useAccount();
  const [agentType, setAgentType] = useState<'worker' | 'org'>('worker');
  const [activeTab, setActiveTab] = useState<'chat' | 'config'>('chat');

  const handleAction = (actionType: string, params: Record<string, any>) => {
    console.log('Action triggered:', actionType, params);
    // Handle suggested actions (e.g., navigate to task page, open bid form)
    // You can add more sophisticated handling here
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-8 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            AI Agent Assistant
          </h1>
          <p className="text-gray-600">
            Chat with your personal AI agent or configure autonomous operations
          </p>
        </div>

        {/* Agent Type Selector */}
        <div className="flex justify-center mb-6">
          <div className="bg-white rounded-lg shadow-md p-1 inline-flex">
            <button
              onClick={() => setAgentType('worker')}
              className={`px-6 py-2 rounded-md transition-colors ${
                agentType === 'worker'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Worker Agent
            </button>
            <button
              onClick={() => setAgentType('org')}
              className={`px-6 py-2 rounded-md transition-colors ${
                agentType === 'org'
                  ? 'bg-purple-600 text-white'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Organization Agent
            </button>
          </div>
        </div>

        {/* Tab Selector */}
        <div className="flex justify-center mb-6">
          <div className="bg-white rounded-lg shadow-md p-1 inline-flex">
            <button
              onClick={() => setActiveTab('chat')}
              className={`px-6 py-2 rounded-md transition-colors ${
                activeTab === 'chat'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Chat Interface
            </button>
            <button
              onClick={() => setActiveTab('config')}
              className={`px-6 py-2 rounded-md transition-colors ${
                activeTab === 'config'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Agent Configuration
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="max-w-4xl mx-auto">
          {activeTab === 'chat' ? (
            <AgentChat agentType={agentType} onAction={handleAction} />
          ) : (
            <div className="bg-white rounded-lg shadow-lg p-6">
              <AgentConfiguration />
            </div>
          )}
        </div>

        {/* Info Cards */}
        <div className="mt-12 grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-2">
              {agentType === 'worker' ? 'Scout AI' : 'Forge AI'}
            </h3>
            <p className="text-gray-600 text-sm mb-4">
              {agentType === 'worker' 
                ? 'Your personal assistant for discovering tasks, optimizing bids, and managing your freelance career on WorkBridge.'
                : 'Your intelligent hiring assistant for posting tasks, evaluating candidates, and managing projects on WorkBridge.'}
            </p>
            <ul className="space-y-2 text-sm text-gray-700">
              {agentType === 'worker' ? (
                <>
                  <li className="flex items-start">
                    <span className="text-blue-600 mr-2">✓</span>
                    Discover matching tasks based on your skills
                  </li>
                  <li className="flex items-start">
                    <span className="text-blue-600 mr-2">✓</span>
                    Get optimal bid recommendations
                  </li>
                  <li className="flex items-start">
                    <span className="text-blue-600 mr-2">✓</span>
                    Track your portfolio and earnings
                  </li>
                </>
              ) : (
                <>
                  <li className="flex items-start">
                    <span className="text-purple-600 mr-2">✓</span>
                    Post tasks with optimal budget ranges
                  </li>
                  <li className="flex items-start">
                    <span className="text-purple-600 mr-2">✓</span>
                    Evaluate bids with AI-powered scoring
                  </li>
                  <li className="flex items-start">
                    <span className="text-purple-600 mr-2">✓</span>
                    Manage projects and track spending
                  </li>
                </>
              )}
            </ul>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-2">
              Getting Started
            </h3>
            <p className="text-gray-600 text-sm mb-4">
              Make sure you have both services running to use the AI agents:
            </p>
            <div className="space-y-3 text-sm">
              <div className="bg-gray-50 rounded p-3">
                <p className="font-mono text-xs text-gray-700 mb-1">
                  # Start Python Agent API
                </p>
                <p className="font-mono text-xs text-blue-600">
                  cd agent-api && uvicorn main:app --reload --port 3001
                </p>
              </div>
              <div className="bg-gray-50 rounded p-3">
                <p className="font-mono text-xs text-gray-700 mb-1">
                  # Start TypeScript Agent API
                </p>
                <p className="font-mono text-xs text-blue-600">
                  cd agent && AGENT_TYPE=api npm run dev
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
