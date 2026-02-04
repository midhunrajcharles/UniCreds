'use client';

import { useMemo } from 'react';
import { useAccount } from 'wagmi';
import { Bot, TrendingUp, Award, DollarSign, Activity, Wallet } from 'lucide-react';
import { useWorkerTasks } from '@/hooks/useTaskMarketplace';
import { useCredentialStats } from '@/hooks/useCredentials';
import { LoadingState, SkeletonStat, SkeletonCard } from '@/components/LoadingState';
import { EmptyState } from '@/components/ErrorState';
import { formatUSDC, formatRelativeTime, formatDeadline, bpsToPercent } from '@/lib/utils';
import { TaskStatus } from '@/lib/contracts';

export function WorkerDashboard() {
  const { address, isConnected } = useAccount();
  const { data: tasks, isLoading: tasksLoading } = useWorkerTasks(address);
  const { data: credStats, isLoading: credsLoading } = useCredentialStats(address);

  // Calculate stats from blockchain data
  const stats = useMemo(() => {
    if (!tasks || !credStats) {
      return {
        totalEarnings: '0',
        activeAgent: false,
        credentialCount: 0,
        averageRating: 0,
        activeTasks: 0,
        completedTasks: 0,
      };
    }

    const completedTasks = tasks.filter((t) => t.status === TaskStatus.Completed);
    const activeTasks = tasks.filter(
      (t) => t.status === TaskStatus.InProgress || t.status === TaskStatus.Submitted
    );

    const totalEarnings = completedTasks.reduce((sum, task) => sum + task.agreedRate, 0n);

    return {
      totalEarnings: formatUSDC(totalEarnings),
      activeAgent: false, // Would need agent status from backend
      credentialCount: credStats.totalCredentials,
      averageRating: credStats.averageRating,
      activeTasks: activeTasks.length,
      completedTasks: completedTasks.length,
    };
  }, [tasks, credStats]);

  // Get active and recent tasks
  const activeTasks = useMemo(() => {
    if (!tasks) return [];
    return tasks
      .filter((t) => t.status === TaskStatus.InProgress || t.status === TaskStatus.Submitted)
      .sort((a, b) => Number(b.createdAt - a.createdAt))
      .slice(0, 5);
  }, [tasks]);

  const recentActivity = useMemo(() => {
    if (!tasks) return [];
    return tasks
      .sort((a, b) => Number(b.createdAt - a.createdAt))
      .slice(0, 4)
      .map((task) => {
        let action = '';
        let status: 'pending' | 'success' | 'error' = 'success';
        
        if (task.status === TaskStatus.Completed) {
          action = `Work approved on Task #${task.id}`;
          status = 'success';
        } else if (task.status === TaskStatus.Submitted) {
          action = `Submitted work for Task #${task.id}`;
          status = 'pending';
        } else if (task.status === TaskStatus.InProgress) {
          action = `Working on Task #${task.id}`;
          status = 'success';
        } else {
          action = `Task #${task.id} status: ${TaskStatus[task.status]}`;
        }

        return {
          time: formatRelativeTime(task.createdAt),
          action,
          details: task.description.substring(0, 50) + '...',
          status,
        };
      });
  }, [tasks]);

  // Get skill breakdown
  const topSkills = useMemo(() => {
    if (!credStats?.skillBreakdown) return [];
    return Object.entries(credStats.skillBreakdown)
      .sort(([, a], [, b]) => b.count - a.count)
      .slice(0, 3)
      .map(([skill, data]) => ({
        skill,
        count: data.count,
        rating: data.avgRating,
      }));
  }, [credStats]);

  if (!isConnected) {
    return (
      <EmptyState
        title="Connect Your Wallet"
        message="Please connect your wallet to view your worker dashboard and access your tasks and credentials."
        icon={<Wallet className="h-16 w-16 text-gray-500" />}
      />
    );
  }

  if (tasksLoading || credsLoading) {
    return (
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold text-white">Worker Dashboard</h1>
            <p className="text-gray-400 mt-2">Loading your data...</p>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <SkeletonStat />
          <SkeletonStat />
          <SkeletonStat />
          <SkeletonStat />
        </div>
        <SkeletonCard />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold text-white">Worker Dashboard</h1>
          <p className="text-gray-400 mt-2">Your autonomous agent is working for you</p>
        </div>
        
        <div className="flex items-center space-x-3">
          <div className={`w-3 h-3 rounded-full ${stats.activeAgent ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`} />
          <span className="text-white font-medium">
            {stats.activeAgent ? 'Agent Active' : 'Agent Offline'}
          </span>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          icon={<DollarSign className="h-8 w-8" />}
          title="Total Earnings"
          value={`$${stats.totalEarnings}`}
          subtitle={`${stats.completedTasks} tasks completed`}
        />
        <StatCard
          icon={<Award className="h-8 w-8" />}
          title="Credentials"
          value={stats.credentialCount.toString()}
          subtitle={`${stats.averageRating.toFixed(1)}/5.0 avg rating`}
        />
        <StatCard
          icon={<Activity className="h-8 w-8" />}
          title="Active Tasks"
          value={stats.activeTasks.toString()}
          subtitle={`${stats.completedTasks} completed`}
        />
        <StatCard
          icon={<TrendingUp className="h-8 w-8" />}
          title="Success Rate"
          value={stats.completedTasks > 0 ? '100%' : '0%'}
          subtitle="All tasks approved"
        />
      </div>

      {/* Agent Activity */}
      <div className="bg-gray-800/50 backdrop-blur-md rounded-xl border border-gray-700 p-6">
        <div className="flex items-center space-x-3 mb-6">
          <Bot className="h-6 w-6 text-primary-400" />
          <h2 className="text-2xl font-bold text-white">Recent Activity</h2>
        </div>

        {recentActivity.length === 0 ? (
          <EmptyState
            title="No Activity Yet"
            message="Start by browsing available tasks and placing bids."
          />
        ) : (
          <div className="space-y-4">
            {recentActivity.map((activity, index) => (
              <ActivityLog key={index} {...activity} />
            ))}
          </div>
        )}
      </div>

      {/* Current Tasks */}
      {activeTasks.length > 0 && (
        <div className="bg-gray-800/50 backdrop-blur-md rounded-xl border border-gray-700 p-6">
          <h2 className="text-2xl font-bold text-white mb-6">Active Tasks</h2>
          
          <div className="space-y-4">
            {activeTasks.map((task) => (
              <TaskCard key={task.id.toString()} task={task} />
            ))}
          </div>
        </div>
      )}

      {/* Credentials */}
      {topSkills.length > 0 && (
        <div className="bg-gray-800/50 backdrop-blur-md rounded-xl border border-gray-700 p-6">
          <h2 className="text-2xl font-bold text-white mb-6">Top Skills</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {topSkills.map((skill) => (
              <SkillBadge
                key={skill.skill}
                skill={skill.skill}
                count={skill.count}
                rating={skill.rating}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({ icon, title, value, subtitle }: {
  icon: React.ReactNode;
  title: string;
  value: string;
  subtitle?: string;
}) {
  return (
    <div className="bg-gray-800/50 backdrop-blur-md rounded-xl border border-gray-700 p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="text-primary-400">{icon}</div>
      </div>
      <h3 className="text-gray-400 text-sm mb-1">{title}</h3>
      <p className="text-3xl font-bold text-white">{value}</p>
      {subtitle && <p className="text-gray-500 text-sm mt-1">{subtitle}</p>}
    </div>
  );
}

function ActivityLog({ time, action, details, status }: {
  time: string;
  action: string;
  details: string;
  status: 'pending' | 'success' | 'error';
}) {
  const statusColors = {
    pending: 'bg-yellow-500',
    success: 'bg-green-500',
    error: 'bg-red-500',
  };

  return (
    <div className="flex items-start space-x-4 p-4 bg-gray-900/50 rounded-lg">
      <div className={`w-2 h-2 rounded-full mt-2 ${statusColors[status]}`} />
      <div className="flex-1">
        <div className="flex items-center justify-between">
          <p className="text-white font-medium">{action}</p>
          <span className="text-gray-500 text-sm">{time}</span>
        </div>
        <p className="text-gray-400 text-sm mt-1">{details}</p>
      </div>
    </div>
  );
}

function TaskCard({ task }: { task: any }) {
  const progress = task.status === TaskStatus.Submitted ? 90 : task.status === TaskStatus.InProgress ? 50 : 0;

  return (
    <div className="p-4 bg-gray-900/50 rounded-lg border border-gray-700 hover:border-primary-500 transition">
      <div className="flex items-center justify-between mb-3">
        <div>
          <span className="text-gray-500 text-sm">Task #{task.id.toString()}</span>
          <h3 className="text-white font-semibold">{task.description}</h3>
        </div>
        <span className="px-3 py-1 bg-blue-900/50 text-blue-300 text-sm rounded-full">
          {TaskStatus[task.status]}
        </span>
      </div>
      
      <div className="flex items-center justify-between text-sm mb-3">
        <span className="text-gray-400">Deadline: {formatDeadline(task.deadline)}</span>
        <span className="text-green-400 font-semibold">${formatUSDC(task.agreedRate)}</span>
      </div>

      <div className="w-full bg-gray-700 rounded-full h-2">
        <div
          className="bg-primary-500 h-2 rounded-full transition-all"
          style={{ width: `${progress}%` }}
        />
      </div>
      <p className="text-gray-500 text-xs mt-1">{progress}% complete</p>
    </div>
  );
}

function SkillBadge({ skill, count, rating }: {
  skill: string;
  count: number;
  rating: number;
}) {
  return (
    <div className="p-4 bg-gray-900/50 rounded-lg border border-gray-700">
      <div className="flex items-center justify-between mb-2">
        <h4 className="text-white font-semibold">{skill}</h4>
        <Award className="h-5 w-5 text-yellow-400" />
      </div>
      <p className="text-gray-400 text-sm">{count} credentials</p>
      <div className="flex items-center space-x-1 mt-2">
        <span className="text-yellow-400 text-lg">★</span>
        <span className="text-white font-medium">{rating.toFixed(1)}</span>
      </div>
    </div>
  );
}
