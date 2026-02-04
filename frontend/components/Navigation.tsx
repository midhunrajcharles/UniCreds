'use client';

import Link from 'next/link';
import { Bot, Briefcase, Settings, Home } from 'lucide-react';
import { ConnectButton } from '@rainbow-me/rainbowkit';

export function Navigation() {
  return (
    <nav className="bg-gray-900/50 backdrop-blur-md border-b border-gray-700">
      <div className="container mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Bot className="h-8 w-8 text-primary-400" />
            <h1 className="text-2xl font-bold text-white">WorkBridge</h1>
            <span className="text-sm text-gray-400">Agentic Finance</span>
          </div>
          
          <div className="flex items-center space-x-6">
            <Link
              href="/"
              className="flex items-center space-x-2 text-gray-300 hover:text-white transition"
            >
              <Home className="h-5 w-5" />
              <span>Home</span>
            </Link>
            <Link
              href="/dashboard"
              className="flex items-center space-x-2 text-gray-300 hover:text-white transition"
            >
              <Briefcase className="h-5 w-5" />
              <span>Dashboard</span>
            </Link>
            <Link
              href="/tasks"
              className="flex items-center space-x-2 text-gray-300 hover:text-white transition"
            >
              <Briefcase className="h-5 w-5" />
              <span>Tasks</span>
            </Link>
            <Link
              href="/agent"
              className="flex items-center space-x-2 text-gray-300 hover:text-white transition"
            >
              <Settings className="h-5 w-5" />
              <span>Agent Config</span>
            </Link>
            <ConnectButton />
          </div>
        </div>
      </div>
    </nav>
  );
}
