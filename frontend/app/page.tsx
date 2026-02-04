'use client';

import Link from 'next/link';
import { Bot, Briefcase, Settings } from 'lucide-react';

export default function Home() {
  return (
    <div className="text-center py-20">
      <h1 className="text-6xl font-bold text-white mb-6">
        The Future of <span className="text-primary-400">Freelance Work</span>
      </h1>
      <p className="text-xl text-gray-300 mb-12 max-w-3xl mx-auto">
        AI agents automatically discover tasks, negotiate rates, and manage your freelance career
        while you focus on doing great work.
      </p>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-16 max-w-6xl mx-auto">
        <FeatureCard
          icon={<Bot className="h-12 w-12 text-primary-400" />}
          title="Autonomous Agents"
          description="Your AI agent works 24/7 finding tasks, negotiating rates, and optimizing your career path"
        />
        <FeatureCard
          icon={<Briefcase className="h-12 w-12 text-primary-400" />}
          title="ENS Credentials"
          description="Build portable, verifiable reputation as NFTs that you own forever"
        />
        <FeatureCard
          icon={<Settings className="h-12 w-12 text-primary-400" />}
          title="Yield Optimization"
          description="Earn yield on locked bonds through Uniswap v4 while tasks are in progress"
        />
      </div>

      <Link
        href="/dashboard"
        className="inline-block mt-12 px-8 py-4 bg-primary-600 hover:bg-primary-700 text-white text-lg font-semibold rounded-lg transition"
      >
        Get Started
      </Link>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode; title: string; description: string }) {
  return (
    <div className="bg-gray-800/50 backdrop-blur-md p-8 rounded-xl border border-gray-700 hover:border-primary-500 transition">
      <div className="flex justify-center mb-4">{icon}</div>
      <h3 className="text-xl font-semibold text-white mb-3">{title}</h3>
      <p className="text-gray-400">{description}</p>
    </div>
  );
}
