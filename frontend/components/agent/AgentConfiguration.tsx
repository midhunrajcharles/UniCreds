'use client';

import { useState } from 'react';
import { useAccount } from 'wagmi';
import { Bot, Settings, Shield, DollarSign, TrendingUp, Save, Wallet } from 'lucide-react';
import { useAgentConfig, useAuthorizeAgent } from '@/hooks/useAgentAccount';
import { EmptyState } from '@/components/ErrorState';
import { parseUSDC } from '@/lib/utils';

interface AgentConfig {
  enabled: boolean;
  minRate: string;
  maxRate: string;
  riskTolerance: 'low' | 'medium' | 'high';
  maxBondPercentage: number;
  autoApprove: boolean;
  maxSpendPerTx: string;
  dailySpendLimit: string;
}

export function AgentConfiguration() {
  const { address, isConnected } = useAccount();
  
  // For demo purposes, using local state. In production, this would come from AgentAccount contract
  const [config, setConfig] = useState<AgentConfig>({
    enabled: false,
    minRate: '80',
    maxRate: '150',
    riskTolerance: 'medium',
    maxBondPercentage: 10,
    autoApprove: false,
    maxSpendPerTx: '50',
    dailySpendLimit: '500',
  });

  const [saved, setSaved] = useState(false);

  // Hook for saving to contract (would need user's agent account address)
  const { authorizeAgent, isPending, isSuccess } = useAuthorizeAgent(address);

  const handleSave = () => {
    // In a full implementation, this would:
    // 1. Deploy an AgentAccount if user doesn't have one
    // 2. Authorize the agent with the spending limits
    // 3. Store configuration preferences
    
    // For now, just show success message
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);

    // Example of how to call the contract (commented out):
    // const maxSpend = parseUSDC(config.maxSpendPerTx);
    // const dailyLimit = parseUSDC(config.dailySpendLimit);
    // authorizeAgent(agentAddress, maxSpend, dailyLimit);
  };

  if (!isConnected) {
    return (
      <EmptyState
        title="Connect Your Wallet"
        message="Please connect your wallet to configure your autonomous AI agent."
        icon={<Wallet className="h-16 w-16 text-gray-500" />}
      />
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-4xl font-bold text-white">Agent Configuration</h1>
        <p className="text-gray-400 mt-2">Configure your autonomous AI agent's behavior</p>
      </div>

      {/* Agent Status */}
      <div className="bg-gray-800/50 backdrop-blur-md rounded-xl border border-gray-700 p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-primary-900/50 rounded-lg">
              <Bot className="h-8 w-8 text-primary-400" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">Agent Status</h2>
              <p className="text-gray-400">
                {config.enabled ? 'Your agent is actively working' : 'Agent is currently disabled'}
              </p>
            </div>
          </div>

          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={config.enabled}
              onChange={(e) => setConfig({ ...config, enabled: e.target.checked })}
              className="sr-only peer"
            />
            <div className="w-14 h-7 bg-gray-700 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-800 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[4px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-primary-600"></div>
          </label>
        </div>
      </div>

      {/* Rate Configuration */}
      <div className="bg-gray-800/50 backdrop-blur-md rounded-xl border border-gray-700 p-6">
        <div className="flex items-center space-x-3 mb-6">
          <DollarSign className="h-6 w-6 text-primary-400" />
          <h2 className="text-2xl font-bold text-white">Rate Settings</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-gray-300 mb-2">Minimum Rate (USDC)</label>
            <input
              type="number"
              value={config.minRate}
              onChange={(e) => setConfig({ ...config, minRate: e.target.value })}
              className="w-full px-4 py-3 bg-gray-900/50 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-primary-500"
            />
            <p className="text-gray-500 text-sm mt-1">Agent won't bid below this rate</p>
          </div>

          <div>
            <label className="block text-gray-300 mb-2">Maximum Rate (USDC)</label>
            <input
              type="number"
              value={config.maxRate}
              onChange={(e) => setConfig({ ...config, maxRate: e.target.value })}
              className="w-full px-4 py-3 bg-gray-900/50 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-primary-500"
            />
            <p className="text-gray-500 text-sm mt-1">Agent won't bid above this rate</p>
          </div>
        </div>
      </div>

      {/* Risk Configuration */}
      <div className="bg-gray-800/50 backdrop-blur-md rounded-xl border border-gray-700 p-6">
        <div className="flex items-center space-x-3 mb-6">
          <TrendingUp className="h-6 w-6 text-primary-400" />
          <h2 className="text-2xl font-bold text-white">Risk Settings</h2>
        </div>

        <div className="space-y-6">
          <div>
            <label className="block text-gray-300 mb-3">Risk Tolerance</label>
            <div className="grid grid-cols-3 gap-4">
              {(['low', 'medium', 'high'] as const).map((level) => (
                <button
                  key={level}
                  onClick={() => setConfig({ ...config, riskTolerance: level })}
                  className={`p-4 rounded-lg border-2 transition ${
                    config.riskTolerance === level
                      ? 'border-primary-500 bg-primary-900/30'
                      : 'border-gray-700 bg-gray-900/50 hover:border-gray-600'
                  }`}
                >
                  <p className="text-white font-semibold capitalize">{level}</p>
                  <p className="text-gray-400 text-sm mt-1">
                    {level === 'low' && 'Conservative bidding'}
                    {level === 'medium' && 'Balanced approach'}
                    {level === 'high' && 'Aggressive bidding'}
                  </p>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-gray-300 mb-2">
              Maximum Bond Percentage: {config.maxBondPercentage}%
            </label>
            <input
              type="range"
              min="1"
              max="20"
              value={config.maxBondPercentage}
              onChange={(e) => setConfig({ ...config, maxBondPercentage: parseInt(e.target.value) })}
              className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer"
            />
            <p className="text-gray-500 text-sm mt-1">
              Maximum percentage of payment to put up as bond
            </p>
          </div>
        </div>
      </div>

      {/* Security Settings */}
      <div className="bg-gray-800/50 backdrop-blur-md rounded-xl border border-gray-700 p-6">
        <div className="flex items-center space-x-3 mb-6">
          <Shield className="h-6 w-6 text-primary-400" />
          <h2 className="text-2xl font-bold text-white">Security Limits</h2>
        </div>

        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-gray-300 mb-2">Max Spend Per Transaction (USDC)</label>
              <input
                type="number"
                value={config.maxSpendPerTx}
                onChange={(e) => setConfig({ ...config, maxSpendPerTx: e.target.value })}
                className="w-full px-4 py-3 bg-gray-900/50 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-primary-500"
              />
              <p className="text-gray-500 text-sm mt-1">
                Maximum amount agent can spend in one transaction
              </p>
            </div>

            <div>
              <label className="block text-gray-300 mb-2">Daily Spend Limit (USDC)</label>
              <input
                type="number"
                value={config.dailySpendLimit}
                onChange={(e) => setConfig({ ...config, dailySpendLimit: e.target.value })}
                className="w-full px-4 py-3 bg-gray-900/50 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-primary-500"
              />
              <p className="text-gray-500 text-sm mt-1">
                Total amount agent can spend per day
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between p-4 bg-gray-900/50 rounded-lg">
            <div>
              <p className="text-white font-medium">Auto-Approve Work Submission</p>
              <p className="text-gray-400 text-sm">Agent automatically submits completed work</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={config.autoApprove}
                onChange={(e) => setConfig({ ...config, autoApprove: e.target.checked })}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-700 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-800 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-600"></div>
            </label>
          </div>
        </div>
      </div>

      {/* Save Button */}
      <div className="flex items-center justify-end space-x-4">
        {saved && (
          <span className="text-green-400 font-medium">✓ Configuration saved</span>
        )}
        {isPending && (
          <span className="text-yellow-400 font-medium">⏳ Saving to blockchain...</span>
        )}
        {isSuccess && (
          <span className="text-green-400 font-medium">✓ Saved to blockchain!</span>
        )}
        <button
          onClick={handleSave}
          disabled={isPending}
          className="flex items-center space-x-2 px-6 py-3 bg-primary-600 hover:bg-primary-700 text-white rounded-lg transition font-semibold disabled:opacity-50"
        >
          <Save className="h-5 w-5" />
          <span>{isPending ? 'Saving...' : 'Save Configuration'}</span>
        </button>
      </div>

      {/* Info Box */}
      <div className="bg-blue-900/20 border border-blue-700/50 rounded-lg p-4">
        <h3 className="text-blue-300 font-semibold mb-2">💡 How Agent Configuration Works</h3>
        <ul className="text-gray-300 text-sm space-y-2">
          <li>• Your agent will only bid on tasks within your rate range</li>
          <li>• Risk tolerance affects how aggressively the agent bids</li>
          <li>• Security limits prevent unauthorized spending</li>
          <li>• Configuration is stored locally until AgentAccount deployment</li>
          <li>• You can revoke agent permissions at any time</li>
        </ul>
      </div>
    </div>
  );
}
